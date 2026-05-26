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
  const existing = await findProductByName(api, payload.name);
  const product = existing
    ? (await api.put(`products/${existing.id}`, payload)).data
    : (await api.post('products', payload)).data;
  return { product, action: existing ? 'updated' : 'created' };
}

function buildWcmtPayload() {
  const rows = [
    ['WCMT020104-B', '3.8', '5.56', '2.38', '0.4', '-', 'M2.5x5', 'T8'],
    ['WCMT030208 PA', '4.3', '6.35', '2.38', '0.8', '2.5', 'M2.5x5', 'T8'],
    ['WCMT040208 PA', '5.4', '7.94', '3.18', '0.8', '2.8', 'M2.5x6', 'T8'],
    ['WCMT050308 PA', '6.5', '9.525', '3.97', '0.8', '3.4', 'M3.0x7', 'T10'],
    ['WCMT06T308 PA', '6.5', '9.525', '3.97', '0.8', '4.4', 'M3.5x8', 'T15'],
    ['WCMT080412 PA', '8.7', '12.7', '4.76', '1.2', '5.5', 'M4.0x10', 'T15'],
  ];

  return {
    name: 'WCMT Сменные пластины',
    sku: 'WCMT-PLATES',
    type: 'variable',
    status: 'publish',
    catalog_visibility: 'visible',
    categories: [{ id: DRILL_INSERTS_ID }, { id: INSERTS_ID }],
    images: [],
    short_description:
      '<p>WCMT — сменные твердосплавные пластины для сверл серии WC. Добавлены отдельным товаром.</p>',
    description:
      '<p>WCMT — сменные твердосплавные пластины для сверл серии WC.</p>' +
      stockBlock() +
      '<h2>Характеристики</h2>' +
      specTable([
        ['Тип товара', 'Сменная пластина'],
        ['Серия', 'WCMT'],
        ['Фото', 'Без фото'],
      ]) +
      '<h2>Параметры</h2>' +
      parametersTable(['Пластина', 'l', 'd', 't', 'r', 'd1', 'Винт', 'Ключ'], rows),
    attributes: [{ name: 'Пластина', visible: true, variation: true, options: rows.map((row) => row[0]) }],
    _rows: rows,
  };
}

function buildWcSmallPayload() {
  const series = [
    { sku: 'WC10.0-C20-WC02', d: '10.0', lengths: { '2D': '20', '3D': '30', '4D': '40', '5D': '50' } },
    { sku: 'WC10.5-C20-WC02', d: '10.5', lengths: { '2D': '21', '3D': '31.5', '4D': '42', '5D': '52.5' } },
    { sku: 'WC11.0-C20-WC02', d: '11.0', lengths: { '2D': '22', '3D': '33', '4D': '44', '5D': '55' } },
    { sku: 'WC11.5-C20-WC02', d: '11.5', lengths: { '2D': '23', '3D': '34.5', '4D': '46', '5D': '57.5' } },
    { sku: 'WC12.0-C20-WC02', d: '12.0', lengths: { '2D': '24', '3D': '36', '4D': '48', '5D': '60' } },
    { sku: 'WC12.5-C20-WC02', d: '12.5', lengths: { '2D': '25', '3D': '37.5', '4D': '50', '5D': '62.5' } },
    { sku: 'WC13.0-C20-WC02', d: '13.0', lengths: { '2D': '26', '3D': '39', '4D': '52', '5D': '65' } },
    { sku: 'WC13.5-C20-WC02', d: '13.5', lengths: { '2D': '27', '3D': '40.5', '4D': '54', '5D': '67.5' } },
  ];

  return {
    name: 'WC10.0-13.5-C20-WC02 — Корпуса сверл со сменными пластинами',
    sku: 'WC100-135-C20-WC02',
    type: 'variable',
    status: 'publish',
    catalog_visibility: 'visible',
    categories: [{ id: INSERT_DRILL_BODY_ID }, { id: DRILLS_ID }],
    images: [],
    short_description:
      '<p>WC10.0-13.5-C20-WC02 — малые корпусные сверла серии WC со сменной пластиной WCMT020104CR.</p>',
    description:
      '<p>WC10.0-13.5-C20-WC02 — малые корпусные сверла серии WC со сменной пластиной WCMT020104CR.</p>' +
      stockBlock() +
      '<h2>Характеристики</h2>' +
      specTable([
        ['Тип товара', 'Корпус сверла со сменными пластинами'],
        ['Серия', 'WC'],
        ['Глубина сверления', '2D / 3D / 4D / 5D'],
        ['Пластина', 'WCMT020104CR'],
        ['Винт', 'M2.2'],
        ['Ключ', 'T6'],
        ['Хвостовик', '20'],
      ]) +
      '<h2>Параметры</h2>' +
      parametersTable(
        ['Корпус', 'Диаметр', '2D', '3D', '4D', '5D', 'Пластина'],
        series.map((row) => [row.sku, row.d, row.lengths['2D'], row.lengths['3D'], row.lengths['4D'], row.lengths['5D'], 'WCMT020104CR']),
      ),
    attributes: [
      { name: 'Серия', visible: true, variation: true, options: series.map((row) => row.sku) },
      { name: 'Глубина сверления', visible: true, variation: true, options: ['2D', '3D', '4D', '5D'] },
      { name: 'Пластина', visible: true, variation: true, options: ['Без пластины', 'WCMT020104CR - 1 шт'] },
    ],
    _variations: (() => {
      const prices = { '2D': '3953', '3D': '4743', '4D': '5797', '5D': '11858' };
      const rows = [];
      for (const row of series) {
        for (const depth of ['2D', '3D', '4D', '5D']) {
          rows.push({ series: row.sku, depth, plate: 'Без пластины', price: prices[depth] });
          rows.push({ series: row.sku, depth, plate: 'WCMT020104CR - 1 шт', price: prices[depth] });
        }
      }
      return rows;
    })(),
  };
}

async function syncWcmtVariations(api, productId, rows) {
  await clearVariations(api, productId);
  for (const row of rows) {
    await api.post(`products/${productId}/variations`, {
      regular_price: TEMP_PRICE,
      meta_data: [{ key: '_price_cny', value: String(Number((Number(TEMP_PRICE) / 12).toFixed(2))) }],
      description: `<p>l: ${row[1]} мм, d: ${row[2]} мм, t: ${row[3]} мм, r: ${row[4]} мм, d1: ${row[5]}, винт: ${row[6]}, ключ: ${row[7]}</p>`,
      attributes: [{ name: 'Пластина', option: row[0] }],
    });
  }
}

async function syncDrillVariations(api, productId, rows) {
  await clearVariations(api, productId);
  for (const row of rows) {
    await api.post(`products/${productId}/variations`, {
      regular_price: row.price,
      meta_data: [{ key: '_price_cny', value: String(Number((Number(row.price) / 12).toFixed(2))) }],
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
  const wcmtPayload = buildWcmtPayload();
  const wcSmallPayload = buildWcSmallPayload();

  if (!apply) {
    report.push({ action: 'would-upsert', name: wcmtPayload.name, variations: wcmtPayload._rows.length });
    report.push({ action: 'would-upsert', name: wcSmallPayload.name, variations: wcSmallPayload._variations.length });
  } else {
    const wcmt = await upsertVariableProduct(api, wcmtPayload);
    await syncWcmtVariations(api, wcmt.product.id, wcmtPayload._rows);
    report.push({ action: wcmt.action, id: wcmt.product.id, name: wcmt.product.name, variations: wcmtPayload._rows.length });

    const wcSmall = await upsertVariableProduct(api, wcSmallPayload);
    await syncDrillVariations(api, wcSmall.product.id, wcSmallPayload._variations);
    report.push({ action: wcSmall.action, id: wcSmall.product.id, name: wcSmall.product.name, variations: wcSmallPayload._variations.length });
  }

  const reportPath = path.join(__dirname, '..', '..', 'wcmt-wc-small-report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ apply, report }, null, 2));
  console.log(JSON.stringify({ apply, report }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
