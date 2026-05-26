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

async function findBySku(api, sku) {
  const response = await api.get('products', { sku, per_page: 100 });
  return response.data || [];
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

async function main() {
  const apply = process.argv.includes('--apply');
  const env = readEnv(path.join(__dirname, '.env'));
  const payload = JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', '..', 'hld-products.json'), 'utf8'),
  );

  const api = new WooCommerceRestApi({
    url: env.WOO_URL,
    consumerKey: env.WOO_CONSUMER_KEY,
    consumerSecret: env.WOO_CONSUMER_SECRET,
    version: env.WOO_VERSION || 'wc/v3',
  });

  const duplicateSkus = [];
  const allSkus = payload.products.flatMap((item) => [
    item.product.sku,
    ...item.variations.map((variation) => variation.sku),
  ]);

  const duplicateChecks = await mapWithConcurrency(allSkus, 8, async (sku) => {
    const found = await findBySku(api, sku);
    return found.length > 0 ? { sku, ids: found.map((product) => product.id) } : null;
  });
  duplicateSkus.push(...duplicateChecks.filter(Boolean));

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
        },
        null,
        2,
      ),
    );
    return;
  }

  const created = [];
  for (const item of payload.products) {
    try {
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
    } catch (error) {
      console.error(`failed ${item.product.sku}: ${formatError(error)}`);
      throw error;
    }
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'hld-created-products.json'),
    JSON.stringify(created, null, 2),
  );
  console.log(JSON.stringify({ ok: true, created: created.length }, null, 2));
}

main().catch((error) => {
  console.error(formatError(error));
  process.exit(1);
});
