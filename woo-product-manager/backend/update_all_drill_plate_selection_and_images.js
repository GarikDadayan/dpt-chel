const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const FALLBACK_INSERT_PRICE = 1111;
const BODY_BASE_PRICE = 1680;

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

function getMeta(entity, key) {
  return (entity.meta_data || []).find((item) => item.key === key)?.value ?? '';
}

function toRuNumber(value) {
  return String(value).replace(/\./g, ',');
}

function normalizeNumberString(value) {
  return String(value).replace(',', '.');
}

function numericCompare(a, b) {
  return parseFloat(normalizeNumberString(a)) - parseFloat(normalizeNumberString(b));
}

function unique(values) {
  return [...new Set(values)];
}

function hasImageHtml(description) {
  return /<img/i.test(description || '');
}

function buildInlineImageHtml(images) {
  if (!images || !images.length) return '';
  return images
    .slice(0, 4)
    .map(
      (image) =>
        `<p><img class="alignnone size-full wp-image-${image.id} aligncenter" src="${image.src}" alt="${image.alt || ''}" /></p>`,
    )
    .join('');
}

function ensureImagesInDescription(product, description) {
  if (hasImageHtml(description)) return description;
  const imageHtml = buildInlineImageHtml(product.images || []);
  if (!imageHtml) return description;
  return imageHtml + description;
}

function setShortDescription(product, text) {
  return `<p>${text}</p>`;
}

function replaceVariationsDescriptionImages(product, description) {
  return description || '';
}

async function getAllCategoryProducts(api, categoryId) {
  let page = 1;
  const items = [];
  while (true) {
    const response = await api.get('products', { per_page: 100, page, category: categoryId });
    if (!response.data.length) break;
    items.push(...response.data);
    page += 1;
  }
  return items;
}

async function getAllVariations(api, productId) {
  let page = 1;
  const items = [];
  while (true) {
    const response = await api.get(`products/${productId}/variations`, { per_page: 100, page, orderby: 'id', order: 'asc' });
    if (!response.data.length) break;
    items.push(...response.data);
    page += 1;
  }
  return items;
}

async function replaceVariations(api, productId, desiredVariations) {
  const existing = await getAllVariations(api, productId);
  for (const variation of existing) {
    await api.delete(`products/${productId}/variations/${variation.id}`, { force: true });
  }
  const created = [];
  for (const variation of desiredVariations) {
    const response = await api.post(`products/${productId}/variations`, variation);
    created.push({ id: response.data.id, sku: response.data.sku });
  }
  return created;
}

function dsInsertMap() {
  return {
    DS28: '880-040305-H-P',
    DS32: '880-050305-H-P',
    DS36: '880-060406-H-P',
    DS40: '880-070406-H-P',
    DS45: '880-070406-H-P',
    DS50: '880-080508-H-P',
    DS56: '880-090608-H-P',
    DS63: '880-090608-H-P',
  };
}

function buildTpdPayload(product, variations) {
  const insertCode = getMeta(variations[0] || {}, 'cat_no') || product.sku;
  const plateLabel = `1 шт - ${insertCode}`;
  const bodyAttrName = 'Вариация';
  const normalized = variations.map((variation) => ({
    option: variation.attributes?.find((item) => item.name === bodyAttrName)?.option,
    sku: variation.sku,
    price: Number(variation.regular_price || BODY_BASE_PRICE),
    description: variation.description || '',
    meta_data: variation.meta_data || [],
  }));

  const productPatch = {
    attributes: [
      {
        name: bodyAttrName,
        visible: true,
        variation: true,
        options: normalized.map((item) => item.option),
      },
      {
        name: 'Пластина',
        visible: true,
        variation: true,
        options: ['Без пластины', plateLabel],
      },
    ],
    description: ensureImagesInDescription(product, product.description),
    short_description: product.short_description || setShortDescription(product, `${product.name} — сначала выберите вариацию, затем пластину.`),
  };

  const desiredVariations = [];
  for (const item of normalized) {
    desiredVariations.push({
      regular_price: String(item.price),
      sku: item.sku,
      attributes: [
        { name: bodyAttrName, option: item.option },
        { name: 'Пластина', option: 'Без пластины' },
      ],
      description: replaceVariationsDescriptionImages(
        product,
        item.description.replace(/<\/p>\s*$/i, '; Пластина: без пластины.</p>'),
      ),
      meta_data: [...item.meta_data, { key: 'body_price', value: String(item.price) }, { key: 'insert_price', value: String(FALLBACK_INSERT_PRICE) }, { key: 'insert_qty', value: '0' }],
    });
    desiredVariations.push({
      regular_price: String(item.price + FALLBACK_INSERT_PRICE),
      sku: `${item.sku}-PLATE`,
      attributes: [
        { name: bodyAttrName, option: item.option },
        { name: 'Пластина', option: plateLabel },
      ],
      description: replaceVariationsDescriptionImages(
        product,
        item.description.replace(/<\/p>\s*$/i, `; Пластина: ${insertCode}; Количество пластин: 1 шт; Цена пластины: ${FALLBACK_INSERT_PRICE} руб.</p>`),
      ),
      meta_data: [...item.meta_data, { key: 'body_price', value: String(item.price) }, { key: 'insert_price', value: String(FALLBACK_INSERT_PRICE) }, { key: 'insert_qty', value: '1' }],
    });
  }

  return { productPatch, desiredVariations };
}

function buildTePayload(product, variations) {
  const bodyAttrName = 'Диаметр D';
  const normalized = variations.map((variation) => {
    const inner = getMeta(variation, 'inner_insert');
    const outer = getMeta(variation, 'outer_insert');
    return {
      option: variation.attributes?.find((item) => item.name === bodyAttrName)?.option,
      sku: variation.sku,
      price: Number(variation.regular_price || BODY_BASE_PRICE),
      inner,
      outer,
      comboLabel: `Комплект - ${inner} / ${outer}`,
      description: variation.description || '',
      meta_data: variation.meta_data || [],
    };
  });

  const comboOptions = unique(normalized.map((item) => item.comboLabel));

  const productPatch = {
    attributes: [
      {
        name: bodyAttrName,
        visible: true,
        variation: true,
        options: normalized.map((item) => item.option),
      },
      {
        name: 'Пластины',
        visible: true,
        variation: true,
        options: ['Без пластин', ...comboOptions],
      },
    ],
    description: ensureImagesInDescription(product, product.description),
    short_description: product.short_description || setShortDescription(product, `${product.name} — сначала выберите диаметр, затем комплект пластин.`),
  };

  const desiredVariations = [];
  for (const item of normalized) {
    desiredVariations.push({
      regular_price: String(item.price),
      sku: item.sku,
      attributes: [
        { name: bodyAttrName, option: item.option },
        { name: 'Пластины', option: 'Без пластин' },
      ],
      description: item.description.replace(/<\/p>\s*$/i, '; Пластины: без пластин.</p>'),
      meta_data: [...item.meta_data, { key: 'body_price', value: String(item.price) }, { key: 'insert_price', value: String(FALLBACK_INSERT_PRICE * 2) }, { key: 'insert_qty', value: '0' }],
    });
    desiredVariations.push({
      regular_price: String(item.price + FALLBACK_INSERT_PRICE * 2),
      sku: `${item.sku}-PLATES`,
      attributes: [
        { name: bodyAttrName, option: item.option },
        { name: 'Пластины', option: item.comboLabel },
      ],
      description: item.description.replace(
        /<\/p>\s*$/i,
        `; Пластины: ${item.inner} / ${item.outer}; Количество пластин: 2 шт; Цена комплекта пластин: ${FALLBACK_INSERT_PRICE * 2} руб.</p>`,
      ),
      meta_data: [...item.meta_data, { key: 'body_price', value: String(item.price) }, { key: 'insert_price', value: String(FALLBACK_INSERT_PRICE * 2) }, { key: 'insert_qty', value: '2' }],
    });
  }

  return { productPatch, desiredVariations };
}

function buildHlcDrillPayload(product, variations) {
  const mapping = dsInsertMap();
  const bodyAttrName = 'Артикул DS';
  const normalized = variations.map((variation) => {
    const ds = variation.attributes?.find((item) => item.name === bodyAttrName)?.option;
    const insert = mapping[ds] || '';
    return {
      option: ds,
      sku: variation.sku,
      price: Number(variation.regular_price || BODY_BASE_PRICE),
      insert,
      description: variation.description || '',
      meta_data: variation.meta_data || [],
    };
  });
  const plateOptions = unique(normalized.map((item) => `1 шт - ${item.insert}`));

  const productPatch = {
    attributes: [
      {
        name: bodyAttrName,
        visible: true,
        variation: true,
        options: normalized.map((item) => item.option),
      },
      {
        name: 'Пластина',
        visible: true,
        variation: true,
        options: ['Без пластины', ...plateOptions],
      },
    ],
    description: ensureImagesInDescription(product, product.description),
    short_description: product.short_description || setShortDescription(product, `${product.name} — сначала выберите артикул DS, затем пластину.`),
  };

  const desiredVariations = [];
  for (const item of normalized) {
    const plateLabel = `1 шт - ${item.insert}`;
    desiredVariations.push({
      regular_price: String(item.price),
      sku: item.sku,
      attributes: [
        { name: bodyAttrName, option: item.option },
        { name: 'Пластина', option: 'Без пластины' },
      ],
      description: item.description.replace(/<\/p>\s*$/i, '; Пластина: без пластины.</p>'),
      meta_data: [...item.meta_data, { key: 'insert', value: item.insert }, { key: 'body_price', value: String(item.price) }, { key: 'insert_price', value: String(FALLBACK_INSERT_PRICE) }, { key: 'insert_qty', value: '0' }],
    });
    desiredVariations.push({
      regular_price: String(item.price + FALLBACK_INSERT_PRICE),
      sku: `${item.sku}-PLATE`,
      attributes: [
        { name: bodyAttrName, option: item.option },
        { name: 'Пластина', option: plateLabel },
      ],
      description: item.description.replace(/<\/p>\s*$/i, `; Пластина: ${item.insert}; Количество пластин: 1 шт; Цена пластины: ${FALLBACK_INSERT_PRICE} руб.</p>`),
      meta_data: [...item.meta_data, { key: 'insert', value: item.insert }, { key: 'body_price', value: String(item.price) }, { key: 'insert_price', value: String(FALLBACK_INSERT_PRICE) }, { key: 'insert_qty', value: '1' }],
    });
  }

  return { productPatch, desiredVariations };
}

function parseCompatibleInserts(product, variation) {
  const fromAttribute = (product.attributes || []).find((item) => item.name === 'Пластина')?.options || [];
  const filteredAttribute = fromAttribute.filter((item) => item && item !== 'Без пластины');
  if (filteredAttribute.length) return filteredAttribute;
  const fromMeta = getMeta(variation, 'compatible_inserts') || getMeta(product, 'compatible_inserts');
  if (fromMeta) {
    return fromMeta.split(',').map((item) => item.trim()).filter(Boolean);
  }
  const match = (product.description || '').match(/Совместимые пластины<\/td><td>([^<]+)<\/td>/i);
  if (!match) return [];
  return match[1].split(',').map((item) => item.trim()).filter(Boolean);
}

function hldVariationSku(productSku, depth) {
  const parts = String(productSku).split('-');
  const tail = parts.pop();
  return `${parts.join('-')}-${depth}-${tail}`;
}

function buildHldVariablePayload(product, variations) {
  const bodyAttrName = 'Глубина сверления';
  const compatible = parseCompatibleInserts(product, variations[0] || {});
  const defaultDepths = ['1,5D', '3D', '5D'];
  const byDepth = new Map();
  for (const variation of variations) {
    const option = variation.attributes?.find((item) => item.name === bodyAttrName)?.option;
    if (!option || byDepth.has(option)) continue;
    byDepth.set(option, {
      option,
      sku: variation.sku,
      price: Number(variation.regular_price || BODY_BASE_PRICE),
      description: variation.description || '',
      meta_data: variation.meta_data || [],
    });
  }
  const fallbackVariation = variations[0] || { regular_price: BODY_BASE_PRICE, description: '', meta_data: [] };
  const normalized = defaultDepths.map((depth) => {
    if (byDepth.has(depth)) return byDepth.get(depth);
    return {
      option: depth,
      sku: hldVariationSku(product.sku, depth.replace(',', '.')),
      price: Number(fallbackVariation.regular_price || BODY_BASE_PRICE),
      description: fallbackVariation.description || '',
      meta_data: fallbackVariation.meta_data || [],
    };
  });

  const productPatch = {
    attributes: [
      {
        name: bodyAttrName,
        visible: true,
        variation: true,
        options: defaultDepths,
      },
      {
        name: 'Пластина',
        visible: true,
        variation: true,
        options: ['Без пластины', ...compatible],
      },
    ],
  };

  const desiredVariations = [];
  for (const item of normalized) {
    desiredVariations.push({
      regular_price: String(item.price),
      sku: item.sku,
      attributes: [
        { name: bodyAttrName, option: item.option },
        { name: 'Пластина', option: 'Без пластины' },
      ],
      description: item.description.replace(/<\/p>\s*$/i, '; Пластина: без пластины.</p>'),
      meta_data: [...item.meta_data, { key: 'body_price', value: String(item.price) }, { key: 'insert_price', value: String(FALLBACK_INSERT_PRICE) }, { key: 'insert_qty', value: '0' }],
    });
    compatible.forEach((insert, index) => {
      desiredVariations.push({
        regular_price: String(item.price + FALLBACK_INSERT_PRICE),
        sku: `${item.sku}-P${String(index + 1).padStart(2, '0')}`,
        attributes: [
          { name: bodyAttrName, option: item.option },
          { name: 'Пластина', option: insert },
        ],
        description: item.description.replace(/<\/p>\s*$/i, `; Пластина: ${insert}; Количество пластин: 1 шт; Цена пластины: ${FALLBACK_INSERT_PRICE} руб.</p>`),
        meta_data: [...item.meta_data, { key: 'selected_insert', value: insert }, { key: 'body_price', value: String(item.price) }, { key: 'insert_price', value: String(FALLBACK_INSERT_PRICE) }, { key: 'insert_qty', value: '1' }],
      });
    });
  }

  return { productPatch, desiredVariations };
}

function buildHlcDsDescriptionOnly(product) {
  return {
    description: ensureImagesInDescription(product, product.description),
  };
}

async function main() {
  const apply = process.argv.includes('--apply');
  const onlyArg = process.argv.find((arg) => arg.startsWith('--only='));
  const only = new Set((onlyArg ? onlyArg.split('=')[1] : '').split(',').filter(Boolean));
  const familyEnabled = (name) => !only.size || only.has(name);
  const productArg = process.argv.find((arg) => arg.startsWith('--product='));
  const targetProductId = productArg ? Number(productArg.split('=')[1]) : 0;
  const env = readEnv(path.join(__dirname, '.env'));
  const api = new WooCommerceRestApi({
    url: env.WOO_URL,
    consumerKey: env.WOO_CONSUMER_KEY,
    consumerSecret: env.WOO_CONSUMER_SECRET,
    version: env.WOO_VERSION || 'wc/v3',
  });

  const products = await getAllCategoryProducts(api, 27);
  const report = [];

  for (const product of products) {
    if (targetProductId && product.id !== targetProductId) continue;
    const sku = product.sku || '';

    if (familyEnabled('tpd') && sku.startsWith('TPD') && product.type === 'variable') {
      const variations = await getAllVariations(api, product.id);
      const { productPatch, desiredVariations } = buildTpdPayload(product, variations);
      report.push({ id: product.id, sku, action: 'tpd', oldVariations: variations.length, newVariations: desiredVariations.length });
      if (apply) {
        await api.put(`products/${product.id}`, productPatch);
        await replaceVariations(api, product.id, desiredVariations);
      }
      continue;
    }

    if (familyEnabled('te') && sku.startsWith('TE') && product.type === 'variable') {
      const variations = await getAllVariations(api, product.id);
      const { productPatch, desiredVariations } = buildTePayload(product, variations);
      report.push({ id: product.id, sku, action: 'te', oldVariations: variations.length, newVariations: desiredVariations.length });
      if (apply) {
        await api.put(`products/${product.id}`, productPatch);
        await replaceVariations(api, product.id, desiredVariations);
      }
      continue;
    }

    if (familyEnabled('hlc-drill') && sku.startsWith('HLC-DRILL-') && product.type === 'variable') {
      const variations = await getAllVariations(api, product.id);
      const { productPatch, desiredVariations } = buildHlcDrillPayload(product, variations);
      report.push({ id: product.id, sku, action: 'hlc-drill', oldVariations: variations.length, newVariations: desiredVariations.length });
      if (apply) {
        await api.put(`products/${product.id}`, productPatch);
        await replaceVariations(api, product.id, desiredVariations);
      }
      continue;
    }

    if (familyEnabled('hld-variable') && sku.startsWith('HLD') && product.type === 'variable') {
      const variations = await getAllVariations(api, product.id);
      const { productPatch, desiredVariations } = buildHldVariablePayload(product, variations);
      report.push({ id: product.id, sku, action: 'hld-variable', oldVariations: variations.length, newVariations: desiredVariations.length });
      if (apply) {
        await api.put(`products/${product.id}`, productPatch);
        await replaceVariations(api, product.id, desiredVariations);
      }
      continue;
    }

    if (familyEnabled('hlc-ds-images') && sku.startsWith('HLC-DS') && product.type === 'variable' && !hasImageHtml(product.description)) {
      const patch = buildHlcDsDescriptionOnly(product);
      report.push({ id: product.id, sku, action: 'hlc-ds-images' });
      if (apply) {
        await api.put(`products/${product.id}`, patch);
      }
      continue;
    }
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'all-drill-plate-selection-and-images-report.json'),
    JSON.stringify(report, null, 2),
  );
  console.log(JSON.stringify({ apply, items: report.length }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data?.message || error.message || String(error));
  process.exit(1);
});
