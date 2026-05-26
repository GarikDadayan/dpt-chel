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

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function formatHldInsert(code) {
  return code.replace(/\bHLD(\d{2})(\d{2})\b/g, 'HLD$1,$2');
}

function formatTpdInsert(code) {
  return code
    .replace(/\bTPD(\d{2})(\d)B~(\d{2})(\d)B\b/g, 'TPD$1,$2B~$3,$4B')
    .replace(/\bTPD(\d{2})(\d)B-(\d{2})(\d)B\b/g, 'TPD$1,$2B-$3,$4B');
}

function formatVisibleNumbers(text) {
  if (!text) return text;
  let result = text;

  result = formatHldInsert(result);
  result = formatTpdInsert(result);

  // Human-readable decimal values should use comma in Russian descriptions.
  result = result.replace(/(\d)\.(\d)/g, '$1,$2');

  return result;
}

function updateAttributeOptions(attributes) {
  if (!Array.isArray(attributes)) return attributes;
  let changed = false;
  const next = attributes.map((attribute) => {
    if (!Array.isArray(attribute.options)) return attribute;

    const updatedOptions = attribute.options.map((option) => {
      if (typeof option !== 'string') return option;
      return formatVisibleNumbers(option);
    });

    const same =
      updatedOptions.length === attribute.options.length &&
      updatedOptions.every((option, index) => option === attribute.options[index]);

    if (same) return attribute;
    changed = true;
    return { ...attribute, options: updatedOptions };
  });

  return changed ? next : attributes;
}

async function getAllDrillProducts(api) {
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

async function getAllVariations(api, productId) {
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

  const products = await getAllDrillProducts(api);
  const report = [];

  for (const product of products) {
    const productPatch = {};
    const nextDescription = formatVisibleNumbers(product.description || '');
    const nextShortDescription = formatVisibleNumbers(product.short_description || '');
    const nextAttributes = updateAttributeOptions(clone(product.attributes || []));

    if (nextDescription !== (product.description || '')) {
      productPatch.description = nextDescription;
    }
    if (nextShortDescription !== (product.short_description || '')) {
      productPatch.short_description = nextShortDescription;
    }
    if (JSON.stringify(nextAttributes) !== JSON.stringify(product.attributes || [])) {
      productPatch.attributes = nextAttributes;
    }

    const variations = await getAllVariations(api, product.id);
    const variationUpdates = [];

    for (const variation of variations) {
      const variationPatch = { id: variation.id };
      const nextVariationDescription = formatVisibleNumbers(variation.description || '');
      const nextVariationAttributes = clone(variation.attributes || []).map((attribute) => {
        if (typeof attribute.option !== 'string') return attribute;
        return { ...attribute, option: formatVisibleNumbers(attribute.option) };
      });

      if (nextVariationDescription !== (variation.description || '')) {
        variationPatch.description = nextVariationDescription;
      }

      if (JSON.stringify(nextVariationAttributes) !== JSON.stringify(variation.attributes || [])) {
        variationPatch.attributes = nextVariationAttributes;
      }

      if (Object.keys(variationPatch).length > 1) {
        variationUpdates.push(variationPatch);
      }
    }

    const hasProductChanges = Object.keys(productPatch).length > 0;
    const hasVariationChanges = variationUpdates.length > 0;

    report.push({
      id: product.id,
      sku: product.sku,
      name: product.name,
      productChanged: hasProductChanges,
      variationChanged: variationUpdates.length,
    });

    if (!apply) continue;

    if (hasProductChanges) {
      await api.put(`products/${product.id}`, productPatch);
    }
    if (hasVariationChanges) {
      await api.post(`products/${product.id}/variations/batch`, { update: variationUpdates });
    }
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'drill-display-number-update-report.json'),
    JSON.stringify(report, null, 2),
  );

  const summary = report.reduce(
    (acc, item) => {
      if (item.productChanged) acc.products += 1;
      if (item.variationChanged) acc.productsWithVariationChanges += 1;
      acc.variations += item.variationChanged;
      return acc;
    },
    { total: report.length, products: 0, productsWithVariationChanges: 0, variations: 0 },
  );

  console.log(JSON.stringify(summary, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data?.message || error.message || String(error));
  process.exit(1);
});
