const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const DRILLS_ID = 27;
const INSERT_DRILL_BODY_ID = 44;
const DRILL_INSERTS_ID = 35;
const INSERTS_ID = 16;
const TEMPLATE_IMAGE_PRODUCT_ID = 8340;
const TEMP_PRICE = '1111';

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

function stockBlock() {
  return (
    '<div class="stock-info">' +
    '<div class="stock-title">Под заказ</div>' +
    '<div class="stock-item">Срок поставки: 21-28 дней</div>' +
    '<div class="stock-item">Прямые поставки от производителя</div>' +
    '</div>'
  );
}

function specTable(rows) {
  return (
    '<table class="spec-table"><tbody>' +
    rows.map(([label, value]) => `<tr><td>${label}</td><td>${value}</td></tr>`).join('') +
    '</tbody></table>'
  );
}

function parametersTable(headers, rows) {
  return (
    '<table class="spec-table"><thead><tr>' +
    headers.map((header) => `<th><h6>${header}</h6></th>`).join('') +
    '</tr></thead><tbody>' +
    rows
      .map(
        (row) =>
          '<tr>' +
          row.map((cell) => `<td style="text-align: center;"><h6>${cell}</h6></td>`).join('') +
          '</tr>',
      )
      .join('') +
    '</tbody></table>'
  );
}

async function findProductByName(api, name) {
  const response = await api.get('products', { search: name, status: 'any', per_page: 100 });
  return response.data.find((product) => product.name === name) || null;
}

async function findProductBySku(api, sku) {
  if (!sku) return null;
  const response = await api.get('products', { sku, status: 'any', per_page: 100 });
  return response.data.find((product) => product.sku === sku) || null;
}

async function listAllVariations(api, productId) {
  const collected = [];
  let page = 1;
  while (true) {
    const response = await api.get(`products/${productId}/variations`, { per_page: 100, page });
    collected.push(...response.data);
    if (response.data.length < 100) break;
    page += 1;
  }
  return collected;
}

async function clearVariations(api, productId) {
  const variations = await listAllVariations(api, productId);
  for (const variation of variations) {
    await api.delete(`products/${productId}/variations/${variation.id}`, { force: true });
  }
}

async function upsertVariableProduct(api, payload) {
  let existing = null;
  if (payload._existingId) {
    try {
      existing = (await api.get(`products/${payload._existingId}`)).data;
    } catch (error) {
      existing = null;
    }
  }
  existing = existing || (await findProductBySku(api, payload.sku)) || (await findProductByName(api, payload.name));
  const updatePayload = { ...payload };
  delete updatePayload._existingId;
  const product = existing
    ? (await api.put(`products/${existing.id}`, updatePayload)).data
    : (await api.post('products', updatePayload)).data;
  return { product, action: existing ? 'updated' : 'created' };
}

function buildSpmgPayload() {
  const rows = [
    ['SPMG030102B', '3.00', '', '', '0.2', '', '', 'T6'],
    ['SPMG040204B', '4.70', '', '2.40', '0.4', '', '', 'T6'],
    ['SPMG050204 PA', '5.00', '', '2.38', '0.4', '2.25', 'M2.2x5-D27', 'T7'],
    ['SPMG060204 PA', '6.00', '', '2.38', '0.4', '2.61', 'M2.2x5', 'T7'],
    ['SPMG07T308 PA', '7.94', '', '3.97', '0.8', '2.85', 'M2.5x8', 'T8'],
    ['SPMG090408 PA', '9.80', '', '4.30', '0.8', '4.05', 'M3.5x8', 'T15'],
    ['SPMG110408 PA', '11.50', '', '4.80', '0.8', '4.45', 'M4.0x10', 'T15'],
    ['SPMG140512 PA', '14.30', '', '5.20', '1.2', '5.75', 'M5.0x11', 'T20'],
  ];

  return {
    name: 'SPMG Сменные пластины',
    sku: 'SPMG-PLATES',
    _existingId: 8071,
    type: 'variable',
    status: 'publish',
    catalog_visibility: 'visible',
    categories: [{ id: DRILL_INSERTS_ID }, { id: INSERTS_ID }],
    images: [],
    short_description: '<p>SPMG — сменные твердосплавные пластины для быстросменных сверл серии SP.</p>',
    description:
      '<p>SPMG — сменные твердосплавные пластины для быстросменных сверл серии SP.</p>' +
      stockBlock() +
      '<h2>Характеристики</h2>' +
      specTable([
        ['Тип товара', 'Сменная пластина'],
        ['Серия', 'SPMG'],
      ]) +
      '<h2>Параметры</h2>' +
      parametersTable(
        ['Пластина', 'd', 'l', 't', 'r', 'd1', 'Винт', 'Ключ'],
        rows.map((row) => row),
      ),
    attributes: [{ name: 'Пластина', visible: true, variation: true, options: rows.map((row) => row[0]) }],
    _rows: rows,
  };
}

function buildSmallProduct({ name, sku, series, plate, screw, wrench, images }) {
  const plateOption = `${plate} - 1 шт`;
  const depthPrices = { '2D': '3953', '3D': '4743', '4D': '5797', '5D': '11858' };
  const variations = [];
  for (const row of series) {
    for (const depth of row.depths) {
      variations.push({ series: row.sku, depth, plate: 'Без пластины', price: depthPrices[depth] });
      variations.push({ series: row.sku, depth, plate: plateOption, price: depthPrices[depth] });
    }
  }

  return {
    name,
    sku,
    _existingId: name.startsWith('SP8.5-10.0') ? 8080 : name.startsWith('SP10.0-12.0') ? 8089 : undefined,
    type: 'variable',
    status: 'publish',
    catalog_visibility: 'visible',
    categories: [{ id: INSERT_DRILL_BODY_ID }, { id: DRILLS_ID }],
    images,
    short_description: `<p>${name} — корпусные сверла серии SP со сменной пластиной ${plate}.</p>`,
    description:
      `<p>${name} — корпусные сверла серии SP со сменной пластиной ${plate}.</p>` +
      stockBlock() +
      '<h2>Характеристики</h2>' +
      specTable([
        ['Тип товара', 'Корпус сверла со сменными пластинами'],
        ['Серия', 'SP'],
        ['Глубина сверления', Array.from(new Set(series.flatMap((row) => row.depths))).join(' / ')],
        ['Пластина', plate],
        ['Винт', screw],
        ['Ключ', wrench],
        ['Хвостовик', '20'],
      ]) +
      '<h2>Параметры</h2>' +
      parametersTable(
        ['Корпус', 'Диаметр', '2D', '3D', '4D', '5D', 'Пластина'],
        series.map((row) => [row.sku, row.diameter, row.lengths['2D'] || '', row.lengths['3D'] || '', row.lengths['4D'] || '', row.lengths['5D'] || '', plate]),
      ),
    attributes: [
      { name: 'Серия', visible: true, variation: true, options: series.map((row) => row.sku) },
      { name: 'Глубина сверления', visible: true, variation: true, options: Array.from(new Set(series.flatMap((row) => row.depths))) },
      { name: 'Пластина', visible: true, variation: true, options: ['Без пластины', plateOption] },
    ],
    _variations: variations,
  };
}

function buildSmallProducts(images) {
  return [
    buildSmallProduct({
      name: 'SP8.5-10.0-C20-SP03 — Корпуса сверл со сменными пластинами',
      sku: 'SP85-100-C20-SP03',
      plate: 'SPMG030102B',
      screw: '',
      wrench: '',
      images,
      series: [
        { sku: 'SP8.5-C20-SP03', diameter: '8.5', depths: ['2D'], lengths: { '2D': '17' } },
        { sku: 'SP9.0-C20-SP03', diameter: '9.0', depths: ['2D'], lengths: { '2D': '18' } },
        { sku: 'SP9.5-C20-SP03', diameter: '9.5', depths: ['2D'], lengths: { '2D': '19' } },
        { sku: 'SP10.0-C20-SP03', diameter: '10.0', depths: ['2D'], lengths: { '2D': '20' } },
      ],
    }),
    buildSmallProduct({
      name: 'SP10.0-12.0-C20-SP04 — Корпуса сверл со сменными пластинами',
      sku: 'SP100-120-C20-SP04',
      plate: 'SPMG040204',
      screw: 'M2.2*4`D27',
      wrench: 'T6',
      images,
      series: [
        { sku: 'SP10.0-C20-SP04', diameter: '10.0', depths: ['2D', '3D', '4D', '5D'], lengths: { '2D': '20', '3D': '30', '4D': '40', '5D': '50' } },
        { sku: 'SP10.5-C20-SP04', diameter: '10.5', depths: ['2D', '3D', '4D', '5D'], lengths: { '2D': '21', '3D': '31.5', '4D': '42', '5D': '52.5' } },
        { sku: 'SP11.0-C20-SP04', diameter: '11.0', depths: ['2D', '3D', '4D', '5D'], lengths: { '2D': '22', '3D': '33', '4D': '44', '5D': '55' } },
        { sku: 'SP11.5-C20-SP04', diameter: '11.5', depths: ['2D', '3D', '4D', '5D'], lengths: { '2D': '23', '3D': '34.5', '4D': '46', '5D': '57.5' } },
        { sku: 'SP12.0-C20-SP04', diameter: '12.0', depths: ['2D', '3D', '4D', '5D'], lengths: { '2D': '24', '3D': '36', '4D': '48', '5D': '60' } },
      ],
    }),
  ];
}

async function syncSpmgVariations(api, productId, rows) {
  await clearVariations(api, productId);
  for (const row of rows) {
    await api.post(`products/${productId}/variations`, {
      regular_price: TEMP_PRICE,
      meta_data: [{ key: '_price_cny', value: String(Number((Number(TEMP_PRICE) / 12).toFixed(2))) }],
      description: `<p>d: ${row[1]} мм, l: ${row[2] || '-'}, t: ${row[3] || '-'}, r: ${row[4]}, d1: ${row[5] || '-'}, винт: ${row[6] || '-'}, ключ: ${row[7]}</p>`,
      attributes: [{ name: 'Пластина', option: row[0] }],
    });
  }
}

async function syncDrillVariations(api, productId, variations) {
  await clearVariations(api, productId);
  for (const variation of variations) {
    await api.post(`products/${productId}/variations`, {
      regular_price: variation.price,
      meta_data: [{ key: '_price_cny', value: String(Number((Number(variation.price) / 12).toFixed(2))) }],
      attributes: [
        { name: 'Серия', option: variation.series },
        { name: 'Глубина сверления', option: variation.depth },
        { name: 'Пластина', option: variation.plate },
      ],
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

  const template = (await api.get(`products/${TEMPLATE_IMAGE_PRODUCT_ID}`)).data;
  const images = template.images.map((image) => ({ id: image.id }));
  const report = [];

  const spmg = buildSpmgPayload();
  if (!apply) {
    report.push({ action: 'would-upsert', name: spmg.name, variations: spmg._rows.length, images: 0 });
  } else {
    const { product, action } = await upsertVariableProduct(api, spmg);
    await syncSpmgVariations(api, product.id, spmg._rows);
    report.push({ action, id: product.id, name: product.name, variations: spmg._rows.length, images: 0 });
  }

  for (const payload of buildSmallProducts(images)) {
    if (!apply) {
      report.push({ action: 'would-upsert', name: payload.name, variations: payload._variations.length, images: images.length });
      continue;
    }
    const { product, action } = await upsertVariableProduct(api, payload);
    await syncDrillVariations(api, product.id, payload._variations);
    report.push({ action, id: product.id, name: product.name, variations: payload._variations.length, images: images.length });
  }

  const reportPath = path.join(__dirname, '..', '..', 'spmg-sp8-small-report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ apply, templateId: TEMPLATE_IMAGE_PRODUCT_ID, report }, null, 2));
  console.log(JSON.stringify({ apply, templateId: TEMPLATE_IMAGE_PRODUCT_ID, report }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
