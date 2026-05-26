const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const DRILL_PARENT_ID = 27;
const INSERT_DRILL_BODY_ID = 44;
const REPLACEABLE_HEAD_DRILL_BODY_ID = 45;
const DRILL_CHILD_IDS = new Set([44, 45, 46, 47, 48, 49, 50, 51]);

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

function dedupeCategories(categories) {
  const seen = new Set();
  return categories.filter((category) => {
    if (seen.has(category.id)) return false;
    seen.add(category.id);
    return true;
  });
}

function detectTargetCategory(product) {
  const sku = (product.sku || '').toUpperCase();
  const name = (product.name || '').toUpperCase();
  const key = `${sku} ${name}`;

  if (
    sku.startsWith('HLD-SPARE') ||
    sku.startsWith('HLD-SPECIAL') ||
    name.includes('ЗАПАСНОЙ КЛЮЧ') ||
    name.includes('СПЕЦИАЛЬНЫЕ ВИНТЫ')
  ) {
    return null;
  }

  if (sku.startsWith('HLC-DS') || sku.startsWith('HLC-DRILL') || name.includes('HLC DRILL')) {
    return REPLACEABLE_HEAD_DRILL_BODY_ID;
  }

  if (
    sku.startsWith('TE') ||
    sku.startsWith('HLD') ||
    sku.startsWith('TPD') ||
    sku.startsWith('TPDB') ||
    key.includes('TPDB') ||
    key.includes('TPD') ||
    key.includes('SF-BR')
  ) {
    return INSERT_DRILL_BODY_ID;
  }

  return null;
}

async function getAllDrillProducts(api) {
  const products = [];
  for (let page = 1; ; page += 1) {
    const response = await api.get('products', {
      per_page: 100,
      page,
      category: DRILL_PARENT_ID,
      orderby: 'id',
      order: 'asc',
    });
    products.push(...response.data);
    if (response.data.length < 100) break;
  }
  return products;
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

  const products = await getAllDrillProducts(api);
  const report = [];

  for (const product of products) {
    const existingCategoryIds = product.categories.map((category) => category.id);
    const hasChildCategory = existingCategoryIds.some((id) => DRILL_CHILD_IDS.has(id));
    const targetCategoryId = detectTargetCategory(product);

    if (!targetCategoryId || hasChildCategory) {
      report.push({
        id: product.id,
        sku: product.sku,
        name: product.name,
        action: 'skip',
        reason: !targetCategoryId ? 'no-mapping' : 'already-has-child',
        categories: product.categories.map((category) => ({ id: category.id, name: category.name })),
      });
      continue;
    }

    const categories = dedupeCategories([
      ...product.categories.map((category) => ({ id: category.id })),
      { id: DRILL_PARENT_ID },
      { id: targetCategoryId },
    ]);

    report.push({
      id: product.id,
      sku: product.sku,
      name: product.name,
      action: apply ? 'update' : 'would-update',
      addCategoryId: targetCategoryId,
      categories,
    });

    if (apply) {
      await api.put(`products/${product.id}`, { categories });
    }
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'drill-subcategory-update-report.json'),
    JSON.stringify(report, null, 2),
  );

  const summary = report.reduce(
    (acc, item) => {
      acc[item.action] = (acc[item.action] || 0) + 1;
      return acc;
    },
    { total: report.length },
  );

  console.log(JSON.stringify(summary, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data?.message || error.message || String(error));
  process.exit(1);
});
