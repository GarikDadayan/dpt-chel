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

async function getAll(api, endpoint, params = {}) {
  const items = [];
  for (let page = 1; ; page += 1) {
    const response = await api.get(endpoint, {
      per_page: 100,
      page,
      ...params,
    });
    items.push(...response.data);
    if (response.data.length < 100) break;
  }
  return items;
}

function isKnownCatalogItem(product) {
  const sku = (product.sku || '').toUpperCase();
  const name = (product.name || '').toUpperCase();
  const haystack = `${sku} ${name}`;

  return [
    'TPDB',
    'TPD',
    'TE',
    'HLD',
    'HLC',
    'SF-BR',
    'FTNB',
    'TW',
    'XOMT',
    'SPMT',
    '880-',
  ].some((token) => haystack.includes(token));
}

async function main() {
  const env = readEnv(path.join(__dirname, '.env'));
  const api = new WooCommerceRestApi({
    url: env.WOO_URL,
    consumerKey: env.WOO_CONSUMER_KEY,
    consumerSecret: env.WOO_CONSUMER_SECRET,
    version: env.WOO_VERSION || 'wc/v3',
  });

  const [categories, products] = await Promise.all([
    getAll(api, 'products/categories', { hide_empty: false, orderby: 'id', order: 'asc' }),
    getAll(api, 'products', { orderby: 'id', order: 'asc', status: 'publish' }),
  ]);

  const selectedProducts = products.filter(isKnownCatalogItem).map((product) => ({
    id: product.id,
    sku: product.sku,
    name: product.name,
    type: product.type,
    catalog_visibility: product.catalog_visibility,
    categories: product.categories.map((category) => ({ id: category.id, name: category.name })),
    price: product.price,
    regular_price: product.regular_price,
  }));

  const report = {
    categories: categories.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      parent: category.parent,
      count: category.count,
    })),
    selectedProducts,
  };

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'catalog-scope-inspection.json'),
    JSON.stringify(report, null, 2),
  );

  console.log(
    JSON.stringify(
      {
        categories: categories.length,
        selectedProducts: selectedProducts.length,
        hiddenSelectedProducts: selectedProducts.filter((item) => item.catalog_visibility !== 'visible').length,
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
