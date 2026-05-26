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

function priceString(value) {
  return String(Math.round(Number(value)));
}

function cnyString(value) {
  const amount = Number(value) / 12;
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
}

function withPriceCnyMeta(metaData, priceRub) {
  const filtered = (metaData || []).filter((item) => item.key !== '_price_cny' && item.key !== 'price_cny');
  return [...filtered, { key: '_price_cny', value: cnyString(priceRub) }];
}

function buildPriceLookup(prices) {
  const lookup = new Map();
  for (const record of prices) {
    for (const key of [normalizeSku(record.sku), compactDrillSku(record.sku)]) {
      if (!lookup.has(key)) {
        lookup.set(key, record);
      }
    }
  }
  return lookup;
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

function findPrice(priceLookup, sku) {
  return priceLookup.get(normalizeSku(sku)) || priceLookup.get(compactDrillSku(sku));
}

async function main() {
  const apply = process.argv.includes('--apply');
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
      id: variation.id,
      sku: variation.sku,
      name: `${product.name} / ${variation.sku || variation.id}`,
      regular_price: variation.regular_price,
      meta_data: variation.meta_data || [],
    }));
  });

  const items = [
    ...products.map((product) => ({
      kind: 'product',
      id: product.id,
      sku: product.sku,
      name: product.name,
      regular_price: product.regular_price,
      meta_data: product.meta_data || [],
    })),
    ...variationGroups.flat(),
  ];

  const matches = [];
  for (const item of items) {
    if (!item.sku) continue;
    const price = findPrice(priceLookup, item.sku);
    if (!price) continue;
    matches.push({
      ...item,
      source_sku: price.sku,
      source_sheet: price.sheet,
      price_rub: price.price_rub,
      price_cny: cnyString(price.price_rub),
    });
  }

  const summary = {
    dryRun: !apply,
    priceRows: priceMap.count,
    productsOnSite: products.length,
    variationsOnSite: variationGroups.flat().length,
    matches: matches.length,
    productMatches: matches.filter((item) => item.kind === 'product').length,
    variationMatches: matches.filter((item) => item.kind === 'variation').length,
    sample: matches.slice(0, 20).map((item) => ({
      kind: item.kind,
      id: item.id,
      parentId: item.parentId,
      sku: item.sku,
      source_sku: item.source_sku,
      old_price: item.regular_price,
      new_price: priceString(item.price_rub),
      price_cny: item.price_cny,
    })),
  };

  if (!apply) {
    fs.writeFileSync(
      path.join(__dirname, '..', '..', 'chain-price-dry-run.json'),
      JSON.stringify(summary, null, 2),
    );
    console.log(JSON.stringify(summary, null, 2));
    return;
  }

  const updated = [];
  for (const item of matches) {
    const payload = {
      regular_price: priceString(item.price_rub),
      meta_data: withPriceCnyMeta(item.meta_data, item.price_rub),
    };
    const endpoint =
      item.kind === 'variation'
        ? `products/${item.parentId}/variations/${item.id}`
        : `products/${item.id}`;
    const response = await api.put(endpoint, payload);
    updated.push({
      kind: item.kind,
      id: item.id,
      parentId: item.parentId,
      sku: item.sku,
      source_sku: item.source_sku,
      price_rub: priceString(item.price_rub),
      price_cny: cnyString(item.price_rub),
      updated_price: response.data.regular_price,
    });
    console.log(`updated ${item.kind} ${item.sku} -> ${priceString(item.price_rub)} RUB / ${cnyString(item.price_rub)} CNY`);
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'chain-price-updated-products.json'),
    JSON.stringify(updated, null, 2),
  );
  console.log(JSON.stringify({ ok: true, updated: updated.length }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data?.message || error.message || String(error));
  process.exit(1);
});
