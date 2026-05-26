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

async function mapWithConcurrency(items, limit, mapper) {
  const results = [];
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await mapper(items[index], index);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => worker()),
  );
  return results;
}

function formatError(error) {
  return error.response?.data?.message || error.message || String(error);
}

async function main() {
  const apply = process.argv.includes('--apply');
  const env = readEnv(path.join(__dirname, '.env'));
  const payload = JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', '..', 'tpd-insert-grouped-products.json'), 'utf8'),
  );

  const api = new WooCommerceRestApi({
    url: env.WOO_URL,
    consumerKey: env.WOO_CONSUMER_KEY,
    consumerSecret: env.WOO_CONSUMER_SECRET,
    version: env.WOO_VERSION || 'wc/v3',
  });

  const oldResponse = await api.get('products', { sku: 'TPD-INSERT', per_page: 10 });
  const oldProduct = oldResponse.data[0] || null;
  const oldVariationIds = new Set();
  if (oldProduct) {
    const oldVariations = await api.get(`products/${oldProduct.id}/variations`, { per_page: 100 });
    for (const variation of oldVariations.data) {
      oldVariationIds.add(variation.id);
    }
  }

  const allSkus = payload.products.flatMap((item) => [
    item.product.sku,
    ...item.variations.map((variation) => variation.sku),
  ]);
  const checks = await mapWithConcurrency(allSkus, 8, async (sku) => {
    const response = await api.get('products', { sku, per_page: 100 });
    return response.data.length > 0
      ? { sku, ids: response.data.map((product) => product.id) }
      : null;
  });
  const duplicateSkus = checks
    .filter(Boolean)
    .map((item) => ({
      sku: item.sku,
      ids: item.ids.filter((id) => id !== (oldProduct && oldProduct.id) && !oldVariationIds.has(id)),
    }))
    .filter((item) => item.ids.length > 0);

  if (duplicateSkus.length > 0) {
    console.log(JSON.stringify({ ok: false, reason: 'duplicates', duplicateSkus }, null, 2));
    process.exit(1);
  }

  if (!apply) {
    console.log(
      JSON.stringify(
        {
          ok: true,
          dryRun: true,
          products: payload.products.length,
          variations: payload.products.reduce((total, item) => total + item.variations.length, 0),
          oldProduct: oldProduct ? { id: oldProduct.id, sku: oldProduct.sku, name: oldProduct.name } : null,
        },
        null,
        2,
      ),
    );
    return;
  }

  const deleted = [];
  if (oldProduct) {
    await api.delete(`products/${oldProduct.id}`, { force: true });
    deleted.push({ id: oldProduct.id, sku: oldProduct.sku, name: oldProduct.name });
  }

  const created = [];
  for (const item of payload.products) {
    const productResponse = await api.post('products', item.product);
    const product = productResponse.data;
    const variationsResponse = await api.post(`products/${product.id}/variations/batch`, {
      create: item.variations,
    });
    created.push({
      id: product.id,
      sku: product.sku,
      name: product.name,
      variations: (variationsResponse.data.create || []).map((variation) => ({
        id: variation.id,
        sku: variation.sku,
      })),
    });
    console.log(`created ${product.sku} -> ${product.id}`);
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'tpd-insert-grouped-created-products.json'),
    JSON.stringify({ deleted, created }, null, 2),
  );
  console.log(JSON.stringify({ ok: true, deleted: deleted.length, created: created.length }, null, 2));
}

main().catch((error) => {
  console.error(formatError(error));
  process.exit(1);
});
