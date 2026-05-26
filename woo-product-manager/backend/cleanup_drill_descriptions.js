const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const DRILL_CATEGORY_ID = 27;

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

function cleanup(text = '') {
  return text.replace(/<\/p><\/p>/g, '</p>').replace(/<p>;\s*/g, '<p>');
}

async function getAllProducts(api) {
  const products = [];
  for (let page = 1; ; page += 1) {
    const response = await api.get('products', {
      per_page: 100,
      page,
      category: DRILL_CATEGORY_ID,
      orderby: 'id',
      order: 'asc',
    });
    products.push(...response.data);
    if (response.data.length < 100) break;
  }
  return products;
}

async function getVariations(api, productId) {
  const variations = [];
  for (let page = 1; ; page += 1) {
    const response = await api.get(`products/${productId}/variations`, {
      per_page: 100,
      page,
      orderby: 'id',
      order: 'asc',
    });
    variations.push(...response.data);
    if (response.data.length < 100) break;
  }
  return variations;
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

  const products = await getAllProducts(api);
  const report = [];

  for (const product of products) {
    const variations = await getVariations(api, product.id);
    const variationUpdates = variations
      .map((variation) => {
        const next = cleanup(variation.description || '');
        if (next === (variation.description || '')) return null;
        return { id: variation.id, description: next };
      })
      .filter(Boolean);

    const nextDescription = cleanup(product.description || '');
    const nextShort = cleanup(product.short_description || '');
    const productPatch = {};
    if (nextDescription !== (product.description || '')) productPatch.description = nextDescription;
    if (nextShort !== (product.short_description || '')) productPatch.short_description = nextShort;

    report.push({
      id: product.id,
      sku: product.sku,
      productChanged: Object.keys(productPatch).length > 0,
      variationChanged: variationUpdates.length,
    });

    if (!apply) continue;
    if (Object.keys(productPatch).length > 0) {
      await api.put(`products/${product.id}`, productPatch);
    }
    if (variationUpdates.length > 0) {
      await api.post(`products/${product.id}/variations/batch`, { update: variationUpdates });
    }
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'cleanup-drill-descriptions-report.json'),
    JSON.stringify(report, null, 2),
  );

  console.log(JSON.stringify({
    updatedProducts: report.filter((item) => item.productChanged).length,
    updatedVariations: report.reduce((sum, item) => sum + item.variationChanged, 0),
  }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data?.message || error.message || String(error));
  process.exit(1);
});
