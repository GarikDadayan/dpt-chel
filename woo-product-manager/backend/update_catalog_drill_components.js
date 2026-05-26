const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const DRILLS_ID = 27;
const INSERT_DRILL_BODY_ID = 44;
const SIDE_SCREW_HEAD_BODY_ID = 48;
const INSERTS_PARENT_ID = 16;
const DRILL_INSERTS_ID = 35;
const SPECIAL_TOOL_ID = 30;
const FALLBACK_PRICE = '1111';
const FALLBACK_CNY = '92.58';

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

async function getProductBySku(api, sku) {
  const response = await api.get('products', { sku, per_page: 100 });
  return response.data[0] || null;
}

async function getVariations(api, productId) {
  return getAll(api, `products/${productId}/variations`, { orderby: 'id', order: 'asc' });
}

async function replaceVariations(api, productId, variations) {
  const existing = await getVariations(api, productId);
  for (const variation of existing) {
    await api.delete(`products/${productId}/variations/${variation.id}`, { force: true });
  }

  const created = [];
  for (const variation of variations) {
    const response = await api.post(`products/${productId}/variations`, variation);
    created.push({ id: response.data.id, sku: response.data.sku });
  }
  return created;
}

function ru(value) {
  return String(value).replace(/\./g, ',');
}

function normalizeSku(value) {
  return String(value)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

function variationSku(prefix, code, index) {
  const normalized = normalizeSku(code);
  const suffix = normalized || Buffer.from(String(code)).toString('hex').slice(0, 16).toUpperCase();
  return `${prefix}-${String(index + 1).padStart(3, '0')}-${suffix}`.slice(0, 90);
}

function fallbackMeta(extra = []) {
  return [
    { key: '_price_cny', value: FALLBACK_CNY },
    { key: 'temporary_price', value: 'true' },
    ...extra,
  ];
}

function variableProductPayload({ name, sku, categories, attributeName, options, description }) {
  return {
    name,
    sku,
    type: 'variable',
    status: 'publish',
    catalog_visibility: 'visible',
    regular_price: FALLBACK_PRICE,
    categories: categories.map((id) => ({ id })),
    short_description: `<p>${name}. Варианты собраны в одной карточке.</p>`,
    description,
    attributes: [
      {
        name: attributeName,
        visible: true,
        variation: true,
        options,
      },
    ],
    meta_data: [
      { key: '_price_cny', value: FALLBACK_CNY },
      { key: 'temporary_price', value: 'true' },
    ],
  };
}

function variationPayload({ sku, attrName, option, description, meta = [] }) {
  return {
    sku,
    regular_price: FALLBACK_PRICE,
    attributes: [{ name: attrName, option }],
    description,
    meta_data: fallbackMeta(meta),
  };
}

function tpdPlateItems() {
  const source = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'tpd-insert-product.json'), 'utf8'));
  return source.variations.map((variation) => {
    const meta = Object.fromEntries((variation.meta_data || []).map((item) => [item.key, item.value]));
    const code = variation.sku;
    const option = code.replace(/(\d+)\.0/g, '$1');
    return {
      code,
      option,
      description:
        `<p>${option} — сменная пластина TPD для корпусов TPDB.</p>` +
        `<table class="spec-table"><tbody>` +
        `<tr><td>Диапазон D</td><td>${ru(meta.diameter_d || '')} мм</td></tr>` +
        `<tr><td>L</td><td>${ru(meta.length_l || '')}</td></tr>` +
        `<tr><td>t</td><td>${ru(meta.thickness_t || '')}</td></tr>` +
        `<tr><td>Винт</td><td>${meta.screw || ''}</td></tr>` +
        `<tr><td>Ключ</td><td>${meta.wrench || ''}</td></tr>` +
        `</tbody></table>`,
      meta,
    };
  });
}

function hldPlateItems() {
  const text = fs.readFileSync(path.join(__dirname, '..', '..', 'build_hld_payloads.py'), 'utf8');
  const matches = [...text.matchAll(/\("HLD(\d{4})",\s*([0-9.]+)\)/g)];
  return matches.map((match) => {
    const rawCode = `HLD${match[1]}`;
    const diameter = Number(match[2]);
    const option = `HLD${ru(diameter.toFixed(2))}`;
    return {
      code: rawCode,
      option,
      description:
        `<p>${option} — сменная корончатая пластина HLD.</p>` +
        `<table class="spec-table"><tbody><tr><td>Диаметр</td><td>${ru(diameter.toFixed(2))} мм</td></tr></tbody></table>`,
      meta: { diameter: diameter.toFixed(2) },
    };
  });
}

function tePlateItems() {
  const text = fs.readFileSync(path.join(__dirname, '..', '..', 'build_te_dx2_payload.py'), 'utf8');
  const matches = [
    ...text.matchAll(/\("(XOMT[^"]+|SPMT[^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)"\)/g),
  ];
  const byCode = new Map();
  for (const match of matches) {
    const [, code, l, t, r, d1, screw, wrench] = match;
    byCode.set(code, {
      code,
      option: code,
      description:
        `<p>${code} — сменная пластина для сверл TE.</p>` +
        `<table class="spec-table"><tbody>` +
        `<tr><td>l</td><td>${ru(l)}</td></tr>` +
        `<tr><td>t</td><td>${ru(t)}</td></tr>` +
        `<tr><td>r</td><td>${ru(r)}</td></tr>` +
        `<tr><td>d1</td><td>${ru(d1)}</td></tr>` +
        `<tr><td>Винт</td><td>${screw}</td></tr>` +
        `<tr><td>Ключ</td><td>${wrench}</td></tr>` +
        `</tbody></table>`,
      meta: { l, t, r, d1, screw, wrench },
    });
  }
  return [...byCode.values()];
}

function hlcPlateItems() {
  const files = ['import_hlc_grouped_ru.py', 'import_hlc_ds45_63_ru.py'];
  const byCode = new Map();
  for (const file of files) {
    const text = fs.readFileSync(path.join(__dirname, '..', '..', file), 'utf8');
    for (const match of text.matchAll(/"insert":\s*"([^"]+)"/g)) {
      const code = match[1];
      byCode.set(code, {
        code,
        option: code,
        description: `<p>${code} — сменная пластина для насадных головок HLC DS.</p>`,
        meta: {},
      });
    }
  }
  return [...byCode.values()].sort((a, b) => a.code.localeCompare(b.code));
}

function componentItems() {
  const items = new Set();
  for (const item of tpdPlateItems()) {
    if (item.meta.screw) items.add(item.meta.screw);
    if (item.meta.wrench) items.add(item.meta.wrench);
  }
  for (const item of tePlateItems()) {
    if (item.meta.screw) items.add(item.meta.screw);
    if (item.meta.wrench) items.add(item.meta.wrench);
  }
  for (const code of ['HLD запасные ключи', 'HLD специальные винты', 'TW20~100']) items.add(code);

  return [...items].sort((a, b) => normalizeSku(a).localeCompare(normalizeSku(b))).map((code) => ({
    code,
    option: code,
    description: `<p>${code} — комплектующая позиция для сверл и сменных пластин.</p>`,
    meta: {},
  }));
}

async function upsertVariableProduct(api, report, config) {
  const options = config.items.map((item) => item.option);
  const productPayload = variableProductPayload({
    name: config.name,
    sku: config.sku,
    categories: config.categories,
    attributeName: config.attributeName,
    options,
    description: config.description,
  });

  const existing = await getProductBySku(api, config.sku);
  const response = existing
    ? await api.put(`products/${existing.id}`, productPayload)
    : await api.post('products', productPayload);
  const product = response.data;

  const variations = config.items.map((item, index) =>
    variationPayload({
      sku: variationSku(config.sku, item.code, index),
      attrName: config.attributeName,
      option: item.option,
      description: item.description,
      meta: [
        { key: 'cat_no', value: item.code },
        ...Object.entries(item.meta || {}).map(([key, value]) => ({ key, value })),
      ],
    }),
  );

  const created = await replaceVariations(api, product.id, variations);
  report.upsertedComponents.push({
    id: product.id,
    sku: config.sku,
    name: config.name,
    action: existing ? 'updated' : 'created',
    variations: created.length,
  });
}

function targetCategoryForProduct(product) {
  const sku = (product.sku || '').toUpperCase();
  const name = (product.name || '').toUpperCase();
  const key = `${sku} ${name}`;

  if (sku.startsWith('TPD') || key.includes('TPDB')) {
    return [DRILLS_ID, SIDE_SCREW_HEAD_BODY_ID];
  }
  if (sku.startsWith('TE') || sku.startsWith('HLD') || sku.startsWith('SF-BR')) {
    return [DRILLS_ID, INSERT_DRILL_BODY_ID];
  }
  return null;
}

function mergeCategoryIds(product, targetIds) {
  return [...new Set([...product.categories.map((category) => category.id), ...targetIds])].map((id) => ({ id }));
}

async function fixCatalogCategories(api, report) {
  const products = await getAll(api, 'products', { status: 'publish', orderby: 'id', order: 'asc' });
  for (const product of products) {
    const targetIds = targetCategoryForProduct(product);
    if (!targetIds) continue;

    const currentIds = product.categories.map((category) => category.id);
    const missing = targetIds.filter((id) => !currentIds.includes(id));
    if (!missing.length && product.catalog_visibility === 'visible') continue;

    const patch = {
      catalog_visibility: 'visible',
      categories: mergeCategoryIds(product, targetIds),
    };
    await api.put(`products/${product.id}`, patch);
    report.updatedCatalogProducts.push({
      id: product.id,
      sku: product.sku,
      name: product.name,
      addedCategoryIds: missing,
      catalog_visibility: product.catalog_visibility,
    });
  }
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

  const report = { apply, updatedCatalogProducts: [], upsertedComponents: [] };

  const componentConfigs = [
    {
      sku: 'TPD-PLATES',
      name: 'TPD Сменные пластины для корпусов TPDB',
      categories: [INSERTS_PARENT_ID, DRILL_INSERTS_ID],
      attributeName: 'Пластина',
      description: '<p>Сменные пластины TPD для корпусов сверл TPDB. Цена временная до получения прайса.</p>',
      items: tpdPlateItems(),
    },
    {
      sku: 'HLD-PLATES',
      name: 'HLD Сменные корончатые пластины',
      categories: [INSERTS_PARENT_ID, DRILL_INSERTS_ID],
      attributeName: 'Пластина',
      description: '<p>Сменные корончатые пластины HLD по диаметрам. Цена временная до получения прайса.</p>',
      items: hldPlateItems(),
    },
    {
      sku: 'TE-PLATES',
      name: 'TE Сменные пластины XOMT/SPMT',
      categories: [INSERTS_PARENT_ID, DRILL_INSERTS_ID],
      attributeName: 'Пластина',
      description: '<p>Внутренние XOMT и наружные SPMT пластины для сверл TE. Цена временная до получения прайса.</p>',
      items: tePlateItems(),
    },
    {
      sku: 'HLC-PLATES',
      name: 'HLC Сменные пластины',
      categories: [INSERTS_PARENT_ID, DRILL_INSERTS_ID],
      attributeName: 'Пластина',
      description: '<p>Сменные пластины для насадных головок HLC DS. Цена временная до получения прайса.</p>',
      items: hlcPlateItems(),
    },
    {
      sku: 'DRILL-SCREWS-TOOLS',
      name: 'Комплектующие для сверл: винты и ключи',
      categories: [SPECIAL_TOOL_ID],
      attributeName: 'Комплектующая',
      description: '<p>Винты, ключи и прочие комплектующие для сверл и сменных пластин. Цена временная до получения прайса.</p>',
      items: componentItems(),
    },
  ];

  if (apply) {
    await fixCatalogCategories(api, report);
    for (const config of componentConfigs) {
      await upsertVariableProduct(api, report, config);
    }
  } else {
    report.wouldCreateOrUpdate = componentConfigs.map((config) => ({
      sku: config.sku,
      name: config.name,
      categories: config.categories,
      variations: config.items.length,
    }));
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'catalog-drill-components-report.json'),
    JSON.stringify(report, null, 2),
  );

  console.log(
    JSON.stringify(
      {
        apply,
        updatedCatalogProducts: report.updatedCatalogProducts.length,
        upsertedComponents: report.upsertedComponents,
        wouldCreateOrUpdate: report.wouldCreateOrUpdate,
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
