const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const DRILLS_ID = 27;
const INSERT_DRILL_BODY_ID = 44;
const DRILL_INSERTS_ID = 35;
const INSERTS_ID = 16;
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
  const existing = (await findProductBySku(api, payload.sku)) || (await findProductByName(api, payload.name));
  const product = existing
    ? (await api.put(`products/${existing.id}`, payload)).data
    : (await api.post('products', payload)).data;
  return { product, action: existing ? 'updated' : 'created' };
}

function decimalRange(start, end, step = 0.5) {
  const values = [];
  for (let value = start; value <= end + 0.0001; value += step) {
    values.push(Number(value.toFixed(1)));
  }
  return values;
}

function integerRange(start, end) {
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

function formatNumber(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function bodyCode(diameter, shank) {
  return `WD${formatNumber(diameter)}-3D-C${shank}`;
}

function buildRows(items) {
  return items.map(([diameter, shank]) => ({
    series: bodyCode(diameter, shank),
    diameter: formatNumber(diameter),
    shank: String(shank),
  }));
}

function rowsFromRanges(ranges) {
  const items = [];
  for (const range of ranges) {
    const values = range.step === 1 ? integerRange(range.start, range.end) : decimalRange(range.start, range.end, range.step || 0.5);
    for (const diameter of values) items.push([diameter, range.shank]);
  }
  return buildRows(items);
}

function buildInsertProduct() {
  const rows = [
    ['WDXT042004', 'M1.8x4.2', 'T6'],
    ['WDXT052504', 'M2.0x5', 'T6'],
    ['WDXT063006', 'M2.2x5', 'T7'],
    ['WDXT073506', 'M2.5x6', 'T8'],
    ['WDXT094008', 'M3.5x8', 'T15'],
    ['WDXT125012', 'M5.0x11', 'T20'],
    ['WDXT156012', 'M6.0x14.2', 'T25'],
  ];

  return {
    name: 'WDXT Сменные пластины',
    sku: 'WDXT-PLATES',
    type: 'variable',
    status: 'publish',
    catalog_visibility: 'visible',
    categories: [{ id: DRILL_INSERTS_ID }, { id: INSERTS_ID }],
    images: [],
    short_description: '<p>WDXT — сменные твердосплавные пластины для быстросменных сверл серии WD.</p>',
    description:
      '<p>WDXT — сменные твердосплавные пластины для быстросменных сверл серии WD.</p>' +
      stockBlock() +
      '<h2>Характеристики</h2>' +
      specTable([
        ['Тип товара', 'Сменная пластина'],
        ['Серия', 'WDXT'],
      ]) +
      '<h2>Параметры</h2>' +
      parametersTable(['Пластина', 'Винт', 'Ключ'], rows),
    attributes: [{ name: 'Пластина', visible: true, variation: true, options: rows.map((row) => row[0]) }],
    _rows: rows,
  };
}

function buildBodyProduct({ name, sku, rows, plate, screw, wrench }) {
  const plateOption = `${plate} - 1 шт`;
  const variations = [];
  for (const row of rows) {
    variations.push({ series: row.series, depth: '3D', plate: 'Без пластины' });
    variations.push({ series: row.series, depth: '3D', plate: plateOption });
  }

  return {
    name,
    sku,
    type: 'variable',
    status: 'publish',
    catalog_visibility: 'visible',
    categories: [{ id: INSERT_DRILL_BODY_ID }, { id: DRILLS_ID }],
    images: [],
    short_description: `<p>${name} — корпусные сверла серии WD 3D со сменной пластиной ${plate}.</p>`,
    description:
      `<p>${name} — корпусные сверла серии WD 3D со сменной пластиной ${plate}.</p>` +
      stockBlock() +
      '<h2>Характеристики</h2>' +
      specTable([
        ['Тип товара', 'Корпус сверла со сменными пластинами'],
        ['Серия', 'WD'],
        ['Глубина сверления', '3D'],
        ['Пластина', plate],
        ['Винт', screw],
        ['Ключ', wrench],
      ]) +
      '<h2>Параметры</h2>' +
      parametersTable(
        ['Корпус', 'Диаметр', 'Глубина', 'Хвостовик', 'Пластина', 'Винт', 'Ключ'],
        rows.map((row) => [row.series, row.diameter, '3D', row.shank, plate, screw, wrench]),
      ),
    attributes: [
      { name: 'Серия', visible: true, variation: true, options: rows.map((row) => row.series) },
      { name: 'Глубина сверления', visible: true, variation: true, options: ['3D'] },
      { name: 'Пластина', visible: true, variation: true, options: ['Без пластины', plateOption] },
    ],
    _variations: variations,
  };
}

function buildBodyProducts() {
  return [
    buildBodyProduct({
      name: 'WD13.0-15.0-3D-C25 — Корпуса сверл со сменными пластинами',
      sku: 'WD130-150-3D-C25',
      rows: rowsFromRanges([{ start: 13, end: 15, shank: 25 }]),
      plate: 'WDXT042004',
      screw: 'M1.8x4.2',
      wrench: 'T6',
    }),
    buildBodyProduct({
      name: 'WD15.5-18.0-3D-C25 — Корпуса сверл со сменными пластинами',
      sku: 'WD155-180-3D-C25',
      rows: rowsFromRanges([{ start: 15.5, end: 18, shank: 25 }]),
      plate: 'WDXT052504',
      screw: 'M2.0x5',
      wrench: 'T6',
    }),
    buildBodyProduct({
      name: 'WD18.5-22.0-3D — Корпуса сверл со сменными пластинами',
      sku: 'WD185-220-3D',
      rows: rowsFromRanges([
        { start: 18.5, end: 20.5, shank: 25 },
        { start: 21, end: 22, shank: 32 },
      ]),
      plate: 'WDXT063006',
      screw: 'M2.2x5',
      wrench: 'T7',
    }),
    buildBodyProduct({
      name: 'WD22.5-28.5-3D-C32 — Корпуса сверл со сменными пластинами',
      sku: 'WD225-285-3D-C32',
      rows: rowsFromRanges([{ start: 22.5, end: 28.5, shank: 32 }]),
      plate: 'WDXT073506',
      screw: 'M2.5x6',
      wrench: 'T8',
    }),
    buildBodyProduct({
      name: 'WD29.0-37.0-3D-C32 — Корпуса сверл со сменными пластинами',
      sku: 'WD290-370-3D-C32',
      rows: rowsFromRanges([
        { start: 29, end: 29.5, shank: 32 },
        { start: 30, end: 37, shank: 32, step: 1 },
      ]),
      plate: 'WDXT094008',
      screw: 'M3.5x8',
      wrench: 'T15',
    }),
    buildBodyProduct({
      name: 'WD38.0-45.0-3D — Корпуса сверл со сменными пластинами',
      sku: 'WD380-450-3D',
      rows: rowsFromRanges([
        { start: 38, end: 42, shank: 32, step: 1 },
        { start: 43, end: 45, shank: 40, step: 1 },
      ]),
      plate: 'WDXT125012',
      screw: 'M5.0x11',
      wrench: 'T20',
    }),
    buildBodyProduct({
      name: 'WD46.0-55.0-3D-C40 — Корпуса сверл со сменными пластинами',
      sku: 'WD460-550-3D-C40',
      rows: rowsFromRanges([{ start: 46, end: 55, shank: 40, step: 1 }]),
      plate: 'WDXT156012',
      screw: 'M6.0x14.2',
      wrench: 'T25',
    }),
  ];
}

async function syncInsertVariations(api, productId, rows) {
  await clearVariations(api, productId);
  for (const row of rows) {
    await api.post(`products/${productId}/variations`, {
      regular_price: TEMP_PRICE,
      meta_data: [{ key: '_price_cny', value: String(Number((Number(TEMP_PRICE) / 12).toFixed(2))) }],
      description: `<p>Винт: ${row[1]}, ключ: ${row[2]}</p>`,
      attributes: [{ name: 'Пластина', option: row[0] }],
    });
  }
}

async function syncBodyVariations(api, productId, rows) {
  await clearVariations(api, productId);
  for (const row of rows) {
    await api.post(`products/${productId}/variations`, {
      regular_price: '',
      attributes: [
        { name: 'Серия', option: row.series },
        { name: 'Глубина сверления', option: row.depth },
        { name: 'Пластина', option: row.plate },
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

  const report = [];
  const insert = buildInsertProduct();
  if (!apply) {
    report.push({ action: 'would-upsert', name: insert.name, variations: insert._rows.length, images: 0 });
  } else {
    const { product, action } = await upsertVariableProduct(api, insert);
    await syncInsertVariations(api, product.id, insert._rows);
    report.push({ action, id: product.id, name: product.name, variations: insert._rows.length, images: 0 });
  }

  for (const payload of buildBodyProducts()) {
    if (!apply) {
      report.push({ action: 'would-upsert', name: payload.name, variations: payload._variations.length, images: 0 });
      continue;
    }
    const { product, action } = await upsertVariableProduct(api, payload);
    await syncBodyVariations(api, product.id, payload._variations);
    report.push({ action, id: product.id, name: product.name, variations: payload._variations.length, images: 0 });
  }

  const reportPath = path.join(__dirname, '..', '..', 'wd-3d-products-report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ apply, report }, null, 2));
  console.log(JSON.stringify({ apply, report }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
