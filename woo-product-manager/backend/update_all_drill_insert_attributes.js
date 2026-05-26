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

function getMetaValue(metaData, key) {
  return (metaData || []).find((item) => item.key === key)?.value;
}

function unique(values) {
  return [...new Set(values)];
}

function parseCompatibleInsertsFromDescription(description) {
  const match = description.match(/Совместимые пластины<\/td><td>([^<]+)<\/td>/i);
  if (!match) return [];
  return match[1]
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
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
    const response = await api.get(`products/${productId}/variations`, { per_page: 100, page });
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

function buildTpdbPayload(product, variations) {
  const insertOptions = unique(variations.map((variation) => getMetaValue(variation.meta_data, 'insert')).filter(Boolean));
  return {
    product: {
      attributes: [
        product.attributes[0],
        {
          name: 'Пластина',
          visible: true,
          variation: true,
          options: insertOptions,
        },
      ],
    },
    variations: variations.map((variation) => ({
      id: variation.id,
      attributes: [
        variation.attributes[0],
        {
          name: 'Пластина',
          option: getMetaValue(variation.meta_data, 'insert'),
        },
      ],
    })),
  };
}

function buildTePayload(product, variations) {
  const innerInsert = getMetaValue(product.meta_data, 'inner_insert') || getMetaValue(variations[0].meta_data, 'inner_insert');
  const outerInsert = getMetaValue(product.meta_data, 'outer_insert') || getMetaValue(variations[0].meta_data, 'outer_insert');
  return {
    product: {
      attributes: [
        product.attributes[0],
        {
          name: 'Внутренняя пластина',
          visible: true,
          variation: true,
          options: [innerInsert],
        },
        {
          name: 'Наружная пластина',
          visible: true,
          variation: true,
          options: [outerInsert],
        },
      ],
    },
    variations: variations.map((variation) => ({
      id: variation.id,
      attributes: [
        variation.attributes[0],
        { name: 'Внутренняя пластина', option: innerInsert },
        { name: 'Наружная пластина', option: outerInsert },
      ],
    })),
  };
}

function buildHlcDsPayload(product, variations) {
  const insert = getMetaValue(product.meta_data, 'insert');
  return {
    product: {
      attributes: [
        product.attributes[0],
        {
          name: 'Пластина',
          visible: true,
          variation: true,
          options: [insert],
        },
      ],
    },
    variations: variations.map((variation) => ({
      id: variation.id,
      attributes: [
        variation.attributes[0],
        { name: 'Пластина', option: insert },
      ],
    })),
  };
}

function buildHlcDrillPayload(product, variations) {
  const mapping = dsInsertMap();
  const insertOptions = unique(
    variations
      .map((variation) => mapping[variation.attributes[0]?.option])
      .filter(Boolean),
  );
  return {
    product: {
      attributes: [
        product.attributes[0],
        {
          name: 'Пластина',
          visible: true,
          variation: true,
          options: insertOptions,
        },
      ],
    },
    variations: variations.map((variation) => ({
      id: variation.id,
      attributes: [
        variation.attributes[0],
        {
          name: 'Пластина',
          option: mapping[variation.attributes[0]?.option],
        },
      ],
    })),
  };
}

function buildHldVariablePayload(product, variations) {
  const compatibleInserts = (getMetaValue(variations[0].meta_data, 'compatible_inserts') || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  const priceByDepth = Object.fromEntries(
    variations.map((variation) => [
      variation.attributes[0]?.option,
      {
        regular_price: variation.regular_price,
        description: variation.description,
        meta_data: variation.meta_data,
        sku: variation.sku,
      },
    ]),
  );
  const depthOptions = product.attributes[0].options;
  const desiredVariations = [];
  for (const depth of depthOptions) {
    for (const insert of compatibleInserts) {
      const existing = priceByDepth[depth];
      desiredVariations.push({
        regular_price: existing?.regular_price || '',
        sku: `${existing?.sku || product.sku}-${insert}`,
        attributes: [
          { name: 'Глубина сверления', option: depth },
          { name: 'Пластина', option: insert },
        ],
        description: `${existing?.description || ''}; Пластина: ${insert}`.trim(),
        meta_data: [
          ...(existing?.meta_data || []),
          { key: 'selected_insert', value: insert },
        ],
      });
    }
  }
  return {
    product: {
      attributes: [
        product.attributes[0],
        {
          name: 'Пластина',
          visible: true,
          variation: true,
          options: compatibleInserts,
        },
      ],
    },
    recreate: desiredVariations,
  };
}

function buildHldSimplePayload(product) {
  const compatibleInserts = parseCompatibleInsertsFromDescription(product.description);
  return {
    product: {
      attributes: [
        {
          name: 'Пластина',
          visible: true,
          variation: false,
          options: compatibleInserts,
        },
      ],
    },
  };
}

function buildSfBrPayload(product, variations) {
  const plateMatch = product.description.match(/<tr>\s*<td>Пластина<\/td>\s*<td>([^<]+)<\/td>/i);
  const insert = plateMatch ? plateMatch[1].trim() : 'QCMT 050204';
  return {
    product: {
      attributes: [
        product.attributes[0],
        product.attributes[1],
        {
          name: 'Пластина',
          visible: true,
          variation: true,
          options: [insert],
        },
      ],
    },
    variations: variations.map((variation) => ({
      id: variation.id,
      attributes: [
        variation.attributes[0],
        { name: 'Пластина', option: insert },
      ],
    })),
  };
}

async function main() {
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
    const label = `${product.id} ${product.sku || product.name}`;
    const isTpd = (product.sku || '').startsWith('TPD');
    if (isTpd) {
      report.push({ id: product.id, sku: product.sku, action: 'skip-already-updated' });
      continue;
    }

    if ((product.sku || '').startsWith('TPDB') || (product.name || '').startsWith('TPDB-')) {
      const variations = await getAllVariations(api, product.id);
      const payload = buildTpdbPayload(product, variations);
      await api.put(`products/${product.id}`, payload.product);
      for (const item of payload.variations) {
        await api.put(`products/${product.id}/variations/${item.id}`, { attributes: item.attributes });
      }
      report.push({ id: product.id, sku: product.sku, action: 'tpdb-updated', variations: payload.variations.length });
      console.log(`updated ${label} TPDB`);
      continue;
    }

    if ((product.sku || '').startsWith('TE')) {
      const variations = await getAllVariations(api, product.id);
      const payload = buildTePayload(product, variations);
      await api.put(`products/${product.id}`, payload.product);
      for (const item of payload.variations) {
        await api.put(`products/${product.id}/variations/${item.id}`, { attributes: item.attributes });
      }
      report.push({ id: product.id, sku: product.sku, action: 'te-updated', variations: payload.variations.length });
      console.log(`updated ${label} TE`);
      continue;
    }

    if ((product.sku || '').startsWith('HLC-DS')) {
      const variations = await getAllVariations(api, product.id);
      const payload = buildHlcDsPayload(product, variations);
      await api.put(`products/${product.id}`, payload.product);
      for (const item of payload.variations) {
        await api.put(`products/${product.id}/variations/${item.id}`, { attributes: item.attributes });
      }
      report.push({ id: product.id, sku: product.sku, action: 'hlc-ds-updated', variations: payload.variations.length });
      console.log(`updated ${label} HLC DS`);
      continue;
    }

    if ((product.sku || '').startsWith('HLC-DRILL-')) {
      const variations = await getAllVariations(api, product.id);
      const payload = buildHlcDrillPayload(product, variations);
      await api.put(`products/${product.id}`, payload.product);
      for (const item of payload.variations) {
        await api.put(`products/${product.id}/variations/${item.id}`, { attributes: item.attributes });
      }
      report.push({ id: product.id, sku: product.sku, action: 'hlc-drill-updated', variations: payload.variations.length });
      console.log(`updated ${label} HLC drill`);
      continue;
    }

    if ((product.sku || '').startsWith('HLD') && product.type === 'variable') {
      const variations = await getAllVariations(api, product.id);
      const payload = buildHldVariablePayload(product, variations);
      await api.put(`products/${product.id}`, payload.product);
      const created = await replaceVariations(api, product.id, payload.recreate);
      report.push({ id: product.id, sku: product.sku, action: 'hld-variable-recreated', variations: created.length });
      console.log(`updated ${label} HLD variable -> ${created.length} variations`);
      continue;
    }

    if ((product.sku || '').startsWith('HLD') && product.type === 'simple') {
      const payload = buildHldSimplePayload(product);
      await api.put(`products/${product.id}`, payload.product);
      report.push({ id: product.id, sku: product.sku, action: 'hld-simple-updated', inserts: payload.product.attributes[0].options.length });
      console.log(`updated ${label} HLD simple`);
      continue;
    }

    if ((product.name || '').startsWith('SF-BR-')) {
      const variations = await getAllVariations(api, product.id);
      const payload = buildSfBrPayload(product, variations);
      await api.put(`products/${product.id}`, payload.product);
      for (const item of payload.variations) {
        await api.put(`products/${product.id}/variations/${item.id}`, { attributes: item.attributes });
      }
      report.push({ id: product.id, sku: product.sku, action: 'sf-br-updated', variations: payload.variations.length });
      console.log(`updated ${label} SF-BR`);
      continue;
    }
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'drill-insert-attributes-report.json'),
    JSON.stringify(report, null, 2),
  );
  console.log(JSON.stringify({ ok: true, updated: report.length }, null, 2));
}

main().catch((error) => {
  console.error(formatError(error));
  process.exit(1);
});
