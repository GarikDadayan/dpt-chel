const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const SKUS = ['TPD-PLATES', 'HLD-PLATES', 'TE-PLATES', 'HLC-PLATES', 'DRILL-SCREWS-TOOLS'];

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

async function getAll(api, endpoint, params = {}) {
  const items = [];
  for (let page = 1; ; page += 1) {
    const response = await api.get(endpoint, { per_page: 100, page, ...params });
    items.push(...response.data);
    if (response.data.length < 100) break;
  }
  return items;
}

async function main() {
  const env = readEnv(path.join(__dirname, '.env'));
  const api = new WooCommerceRestApi({
    url: env.WOO_URL,
    consumerKey: env.WOO_CONSUMER_KEY,
    consumerSecret: env.WOO_CONSUMER_SECRET,
    version: env.WOO_VERSION || 'wc/v3',
  });

  const report = [];
  for (const sku of SKUS) {
    const response = await api.get('products', { sku, per_page: 100 });
    const product = response.data[0];
    if (!product) {
      report.push({ sku, found: false });
      continue;
    }
    const variations = await getAll(api, `products/${product.id}/variations`, { orderby: 'id', order: 'asc' });
    report.push({
      sku,
      found: true,
      id: product.id,
      name: product.name,
      catalog_visibility: product.catalog_visibility,
      categories: product.categories.map((category) => ({ id: category.id, name: category.name })),
      variations: variations.length,
      firstVariation: variations[0]
        ? {
            sku: variations[0].sku,
            price: variations[0].regular_price,
            attributes: variations[0].attributes,
          }
        : null,
    });
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'catalog-drill-components-verify.json'),
    JSON.stringify(report, null, 2),
  );
  console.log(JSON.stringify(report, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
