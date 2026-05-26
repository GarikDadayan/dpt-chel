const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const DRILL_CATEGORY_ID = 27;
const DRILL_CHILD_CATEGORY_IDS = new Set([44, 45, 46, 47, 48, 49, 50, 51]);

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

function isExcluded(product) {
  const sku = (product.sku || '').toUpperCase();
  const name = (product.name || '').toUpperCase();

  return (
    sku.includes('PLATES') ||
    sku.includes('SCREWS') ||
    sku.includes('WRENCH') ||
    sku.includes('TOOLS') ||
    name.includes('ПЛАСТИН') ||
    name.includes('ВИНТ') ||
    name.includes('КЛЮЧ') ||
    name.includes('КОМПЛЕКТУЮЩ')
  );
}

function isDrill(product) {
  if (isExcluded(product)) return false;

  const sku = (product.sku || '').toUpperCase();
  const name = (product.name || '').toUpperCase();
  const categoryIds = product.categories.map((category) => category.id);
  const haystack = `${sku} ${name}`;

  return (
    categoryIds.some((id) => DRILL_CHILD_CATEGORY_IDS.has(id)) ||
    haystack.includes('СВЕРЛ') ||
    haystack.includes('TPDB') ||
    haystack.includes('HLD') ||
    haystack.includes('HLC-DRILL') ||
    haystack.includes('HLC DRILL') ||
    haystack.includes('TE') ||
    haystack.includes('SF-BR')
  );
}

function mergeCategories(product, categoryIds) {
  const ids = new Set(product.categories.map((category) => category.id));
  categoryIds.forEach((id) => ids.add(id));
  return [...ids].map((id) => ({ id }));
}

async function main() {
  const apply = process.argv.includes('--apply');
  const env = readEnv(path.join(__dirname, '.env'));
  const api = new WooCommerceRestApi({
    url: env.WOO_URL,
    consumerKey: env.WOO_CONSUMER_KEY,
    consumerSecret: env.WOO_CONSUMER_SECRET,
    version: env.WOO_VERSION || 'wc/v3',
  });

  const products = await getAll(api, 'products', { status: 'publish', orderby: 'id', order: 'asc' });
  const report = [];

  for (const product of products) {
    if (!isDrill(product)) continue;

    const categoryIds = product.categories.map((category) => category.id);
    const needsDrillParent = !categoryIds.includes(DRILL_CATEGORY_ID);
    const needsVisible = product.catalog_visibility !== 'visible';

    const item = {
      id: product.id,
      sku: product.sku,
      name: product.name,
      action: needsDrillParent || needsVisible ? (apply ? 'update' : 'would-update') : 'ok',
      categoriesBefore: product.categories.map((category) => ({ id: category.id, name: category.name })),
    };

    if (needsDrillParent || needsVisible) {
      item.categoriesAfter = mergeCategories(product, [DRILL_CATEGORY_ID]);
      if (apply) {
        await api.put(`products/${product.id}`, {
          catalog_visibility: 'visible',
          categories: item.categoriesAfter,
        });
      }
    }

    report.push(item);
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'all-drills-in-drill-category-report.json'),
    JSON.stringify(report, null, 2),
  );

  console.log(
    JSON.stringify(
      report.reduce(
        (acc, item) => {
          acc[item.action] = (acc[item.action] || 0) + 1;
          return acc;
        },
        { apply, totalDrillProducts: report.length },
      ),
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
