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

function normalizeSku(value) {
  return String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function compactDrillSku(value) {
  return normalizeSku(value).replace(/A(?=\d+D?$)/g, '').replace(/D$/g, '');
}

function buildPriceLookup(prices) {
  const lookup = new Map();
  for (const record of prices) {
    lookup.set(normalizeSku(record.sku), record);
    lookup.set(compactDrillSku(record.sku), record);
  }
  return lookup;
}

function familyFromSku(sku) {
  const normalized = normalizeSku(sku);
  const match = normalized.match(/^[A-Z]+/);
  return match ? match[0] : 'OTHER';
}

async function getAllPages(api, endpoint, params = {}) {
  const all = [];
  for (let page = 1; ; page += 1) {
    const response = await api.get(endpoint, { ...params, per_page: 100, page });
    all.push(...response.data);
    const totalPages = Number(response.headers['x-wp-totalpages'] || 1);
    if (page >= totalPages) break;
  }
  return all;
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

function hasPrice(priceLookup, sku) {
  return priceLookup.has(normalizeSku(sku)) || priceLookup.has(compactDrillSku(sku));
}

async function main() {
  const env = readEnv(path.join(__dirname, '.env'));
  const priceMap = JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', '..', 'chain-price-map.json'), 'utf8'),
  );
  const priceLookup = buildPriceLookup(priceMap.prices);
  const api = new WooCommerceRestApi({
    url: env.WOO_URL,
    consumerKey: env.WOO_CONSUMER_KEY,
    consumerSecret: env.WOO_CONSUMER_SECRET,
    version: env.WOO_VERSION || 'wc/v3',
  });

  const products = await getAllPages(api, 'products', { status: 'any' });
  const variableProducts = products.filter((product) => product.type === 'variable');
  const variationGroups = await mapWithConcurrency(variableProducts, 6, async (product) => {
    const variations = await getAllPages(api, `products/${product.id}/variations`, { status: 'any' });
    return variations.map((variation) => ({
      kind: 'variation',
      parentId: product.id,
      parentSku: product.sku,
      parentName: product.name,
      id: variation.id,
      sku: variation.sku,
      name: variation.sku || variation.name,
    }));
  });

  const items = [
    ...products.map((product) => ({
      kind: 'product',
      id: product.id,
      sku: product.sku,
      name: product.name,
    })),
    ...variationGroups.flat(),
  ].filter((item) => item.sku && !normalizeSku(item.sku).startsWith('ICD'));

  const missing = items.filter((item) => !hasPrice(priceLookup, item.sku));
  const byFamily = {};
  for (const item of missing) {
    const family = familyFromSku(item.sku);
    byFamily[family] ||= { total: 0, products: 0, variations: 0, sample: [] };
    byFamily[family].total += 1;
    byFamily[family][item.kind === 'variation' ? 'variations' : 'products'] += 1;
    if (byFamily[family].sample.length < 20) {
      byFamily[family].sample.push({
        kind: item.kind,
        sku: item.sku,
        id: item.id,
        parentSku: item.parentSku,
        name: item.name,
      });
    }
  }

  const report = {
    checked: items.length,
    missingCount: missing.length,
    byFamily: Object.fromEntries(
      Object.entries(byFamily).sort((a, b) => b[1].total - a[1].total),
    ),
  };
  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'chain-price-missing-report.json'),
    JSON.stringify(report, null, 2),
  );
  console.log(JSON.stringify(report, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data?.message || error.message || String(error));
  process.exit(1);
});
