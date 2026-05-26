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
    fs.readFileSync(path.join(__dirname, '..', '..', 'tpd-insert-product.json'), 'utf8'),
  );

  const api = new WooCommerceRestApi({
    url: env.WOO_URL,
    consumerKey: env.WOO_CONSUMER_KEY,
    consumerSecret: env.WOO_CONSUMER_SECRET,
    version: env.WOO_VERSION || 'wc/v3',
  });

  const allSkus = [payload.product.sku, ...payload.variations.map((variation) => variation.sku)];
  const checks = await mapWithConcurrency(allSkus, 8, async (sku) => {
    const response = await api.get('products', { sku, per_page: 100 });
    return response.data.length > 0
      ? { sku, ids: response.data.map((product) => product.id) }
      : null;
  });
  const duplicateSkus = checks.filter(Boolean);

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
          sku: payload.product.sku,
          variations: payload.variations.length,
        },
        null,
        2,
      ),
    );
    return;
  }

  const productResponse = await api.post('products', payload.product);
  const product = productResponse.data;
  const variationsResponse = await api.post(`products/${product.id}/variations/batch`, {
    create: payload.variations,
  });

  const created = {
    id: product.id,
    sku: product.sku,
    name: product.name,
    variations: (variationsResponse.data.create || []).map((variation) => ({
      id: variation.id,
      sku: variation.sku,
    })),
  };

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'tpd-insert-created-product.json'),
    JSON.stringify(created, null, 2),
  );
  console.log(JSON.stringify({ ok: true, created }, null, 2));
}

main().catch((error) => {
  console.error(formatError(error));
  process.exit(1);
});
