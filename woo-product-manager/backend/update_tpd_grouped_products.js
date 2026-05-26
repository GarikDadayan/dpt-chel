const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

function readEnv(filePath) {
  return Object.fromEntries(
    fs
      .readFileSync(filePath, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'))
      .map((line) => {
        const index = line.indexOf('=');
        return [line.slice(0, index), line.slice(index + 1)];
      }),
  );
}

function formatError(error) {
  return error.response?.data?.message || error.message || String(error);
}

async function main() {
  const env = readEnv(path.join(__dirname, '.env'));
  const created = JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', '..', 'tpd-insert-grouped-created-products.json'), 'utf8'),
  );
  const payload = JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', '..', 'tpd-insert-grouped-products.json'), 'utf8'),
  );

  const api = new WooCommerceRestApi({
    url: env.WOO_URL,
    consumerKey: env.WOO_CONSUMER_KEY,
    consumerSecret: env.WOO_CONSUMER_SECRET,
    version: env.WOO_VERSION || 'wc/v3',
  });

  const desiredBySku = new Map(payload.products.map((item) => [item.product.sku, item]));
  const updated = [];

  for (const item of created.created) {
    const desired = desiredBySku.get(item.sku);
    if (!desired) continue;

    const response = await api.put(`products/${item.id}`, {
      name: desired.product.name,
      description: desired.product.description,
      short_description: desired.product.short_description,
      attributes: desired.product.attributes,
    });

    const existingVariations = [];
    let page = 1;
    while (true) {
      const variationsResponse = await api.get(`products/${item.id}/variations`, {
        per_page: 100,
        page,
      });
      if (!variationsResponse.data.length) break;
      existingVariations.push(...variationsResponse.data);
      page += 1;
    }

    for (const variation of existingVariations) {
      await api.delete(`products/${item.id}/variations/${variation.id}`, { force: true });
    }

    const createdVariations = [];
    for (const variation of [...desired.variations].reverse()) {
      const variationResponse = await api.post(`products/${item.id}/variations`, variation);
      createdVariations.push({
        id: variationResponse.data.id,
        sku: variationResponse.data.sku,
        option: variationResponse.data.attributes?.[0]?.option,
      });
    }

    updated.push({
      id: item.id,
      sku: item.sku,
      name: response.data.name,
      variations: createdVariations,
    });
    console.log(`updated ${item.sku} -> ${response.data.name} (${createdVariations.length} variations)`);
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'tpd-grouped-products-renamed.json'),
    JSON.stringify(updated, null, 2),
  );
  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'tpd-insert-grouped-created-products.json'),
    JSON.stringify({ created: updated }, null, 2),
  );
  console.log(JSON.stringify({ ok: true, updated: updated.length }, null, 2));
}

main().catch((error) => {
  console.error(formatError(error));
  process.exit(1);
});
