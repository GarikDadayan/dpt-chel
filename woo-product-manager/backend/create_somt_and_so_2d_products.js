const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const DRILLS_ID = 27;
const INSERT_DRILL_BODY_ID = 44;
const DRILL_INSERTS_ID = 35;
const INSERTS_ID = 16;
const TEMP_INSERT_PRICE = '1111';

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

async function upsertProduct(api, payload) {
  const existing = (await findProductBySku(api, payload.sku)) || (await findProductByName(api, payload.name));
  const product = existing
    ? (await api.put(`products/${existing.id}`, payload)).data
    : (await api.post('products', payload)).data;
  return { product, action: existing ? 'updated' : 'created' };
}

function cnyMeta(price) {
  return [{ key: '_price_cny', value: String(Number((Number(price) / 12).toFixed(2))) }];
}

const somtRows = [
  ['SOMT040204 DP', '4.4', '2.38', '0.4', '2.25', '12.0-14.0'],
  ['SOMT050204 DP', '4.9', '2.38', '0.4', '2.25', '14.0-16.0'],
  ['SOMT060204 DP', '5.7', '2.38', '0.4', '2.60', '16.5-19.0'],
  ['SOMT070306 DP', '6.8', '2.80', '0.6', '2.60', '19.5-22.0'],
  ['SOMT08T306 DP', '7.9', '3.97', '0.6', '3.85', '22.5-26.0'],
  ['SOMT09T308 DP', '9.2', '3.97', '0.8', '3.85', '26.5-31.0'],
  ['SOMT11T308 DP', '11.0', '3.97', '0.8', '3.85', '32.0-36.0'],
  ['SOMT130408 DP', '12.8', '4.40', '0.8', '3.85', '37.0-43.0'],
  ['SOMT150510 DP', '15.0', '4.80', '1.0', '3.85', '44.0-50.0'],
];

function buildSomtProduct() {
  return {
    name: 'SOMT Сменные пластины',
    sku: 'SOMT-PLATES',
    type: 'variable',
    status: 'publish',
    catalog_visibility: 'visible',
    categories: [{ id: DRILL_INSERTS_ID }, { id: INSERTS_ID }],
    images: [],
    short_description: '<p>SOMT — сменные твердосплавные пластины для корпусов сверл серии SO.</p>',
    description:
      '<p>SOMT — сменные твердосплавные пластины для корпусов сверл серии SO.</p>' +
      stockBlock() +
      '<h2>Характеристики</h2>' +
      specTable([
        ['Тип товара', 'Сменная пластина'],
        ['Серия', 'SOMT'],
      ]) +
      '<h2>Параметры</h2>' +
      parametersTable(['Пластина', 'd', 't', 'R', 'd1', 'Диапазон сверления'], somtRows),
    attributes: [{ name: 'Пластина', visible: true, variation: true, options: somtRows.map((row) => row[0]) }],
    _rows: somtRows,
  };
}

const soGroups = [
  {
    name: 'SO15.5-16.0-2D-C20-SOMT05 — Корпуса сверл со сменными пластинами',
    sku: 'SO155-160-2D-C20-SOMT05',
    plate: 'SOMT050204',
    screw: 'M2.0',
    wrench: 'T6',
    rows: [
      ['SO15.5-2D-C20-05', '15.5', '100', '50', '50', '31', '20'],
      ['SO16-2D-C20-05', '16', '100', '50', '50', '32', '20'],
    ],
  },
  {
    name: 'SO16.5-19.0-2D-C25-SOMT06 — Корпуса сверл со сменными пластинами',
    sku: 'SO165-190-2D-C25-SOMT06',
    plate: 'SOMT060204',
    screw: 'M2.2',
    wrench: 'T7',
    rows: [
      ['SO16.5-2D-C25-06', '16.5', '110', '56', '54', '33', '25'],
      ['SO17-2D-C25-06', '17', '110', '56', '54', '34', '25'],
      ['SO17.5-2D-C25-06', '17.5', '113', '56', '57', '35', '25'],
      ['SO18-2D-C25-06', '18', '113', '56', '57', '36', '25'],
      ['SO18.5-2D-C25-06', '18.5', '115', '56', '59', '37', '25'],
      ['SO19-2D-C25-06', '19', '115', '56', '59', '38', '25'],
    ],
  },
  {
    name: 'SO19.5-22.0-2D-C25-SOMT07 — Корпуса сверл со сменными пластинами',
    sku: 'SO195-220-2D-C25-SOMT07',
    plate: 'SOMT070306',
    screw: 'M2.2',
    wrench: 'T7',
    rows: [
      ['SO19.5-2D-C25-07', '19.5', '119', '56', '63', '39', '25'],
      ['SO20-2D-C25-07', '20', '119', '56', '63', '40', '25'],
      ['SO20.5-2D-C25-07', '20.5', '121', '56', '65', '41', '25'],
      ['SO21-2D-C25-07', '21', '121', '56', '65', '42', '25'],
      ['SO21.5-2D-C25-07', '21.5', '123', '56', '67', '43', '25'],
      ['SO22-2D-C25-07', '22', '123', '56', '67', '44', '25'],
    ],
  },
  {
    name: 'SO22.5-26.0-2D-SOMT08 — Корпуса сверл со сменными пластинами',
    sku: 'SO225-260-2D-SOMT08',
    plate: 'SOMT08T306',
    screw: 'M2.5',
    wrench: 'T7',
    rows: [
      ['SO22.5-2D-C25-08', '22.5', '123', '56', '67', '45', '25'],
      ['SO23-2D-C25-08', '23', '124', '56', '68', '46', '25'],
      ['SO23.5-2D-C25-08', '23.5', '126', '56', '70', '47', '25'],
      ['SO24-2D-C25-08', '24', '126', '56', '70', '48', '25'],
      ['SO24.5-2D-C25-08', '24.5', '128', '56', '72', '49', '25'],
      ['SO25-2D-C32-08', '25', '128', '60', '72', '50', '32'],
      ['SO25.5-2D-C32-08', '25.5', '133', '60', '73', '51', '32'],
      ['SO26-2D-C32-08', '26', '133', '60', '73', '52', '32'],
    ],
  },
  {
    name: 'SO26.5-31.0-2D-C32-SOMT09 — Корпуса сверл со сменными пластинами',
    sku: 'SO265-310-2D-C32-SOMT09',
    plate: 'SOMT09T308',
    screw: 'M3.5',
    wrench: 'T10',
    rows: [
      ['SO26.5-2D-C32-09', '26.5', '137', '60', '77', '53', '32'],
      ['SO27-2D-C32-09', '27', '137', '60', '77', '54', '32'],
      ['SO27.5-2D-C32-09', '27.5', '139', '60', '79', '55', '32'],
      ['SO28-2D-C32-09', '28', '139', '60', '79', '56', '32'],
      ['SO28.5-2D-C32-09', '28.5', '141', '60', '81', '57', '32'],
      ['SO29-2D-C32-09', '29', '141', '60', '81', '58', '32'],
      ['SO29.5-2D-C32-09', '29.5', '143', '60', '83', '59', '32'],
      ['SO30-2D-C32-09', '30', '143', '60', '83', '60', '32'],
      ['SO30.5-2D-C32-09', '30.5', '145', '60', '85', '61', '32'],
      ['SO31-2D-C32-09', '31', '145', '60', '85', '62', '32'],
    ],
  },
  {
    name: 'SO31.5-37.0-2D-C32-SOMT11 — Корпуса сверл со сменными пластинами',
    sku: 'SO315-370-2D-C32-SOMT11',
    plate: 'SOMT11T308',
    screw: 'M3.5',
    wrench: 'T10',
    rows: [
      ['SO31.5-2D-C32-11', '31.5', '147', '60', '87', '63', '32'],
      ['SO32-2D-C32-11', '32', '147', '60', '87', '64', '32'],
      ['SO33-2D-C32-11', '33', '149', '60', '89', '66', '32'],
      ['SO34-2D-C32-11', '34', '151', '60', '91', '68', '32'],
      ['SO35-2D-C32-11', '35', '153', '60', '93', '70', '32'],
      ['SO36-2D-C32-11', '36', '155', '60', '95', '72', '32'],
      ['SO37-2D-C32-11', '37', '162', '60', '102', '74', '32'],
    ],
  },
  {
    name: 'SO38.0-42.0-2D-C32-SOMT13 — Корпуса сверл со сменными пластинами',
    sku: 'SO380-420-2D-C32-SOMT13',
    plate: 'SOMT130408',
    screw: 'M4.0',
    wrench: 'T15',
    rows: [
      ['SO38-2D-C32-13', '38', '164', '60', '104', '76', '32'],
      ['SO39-2D-C32-13', '39', '166', '60', '106', '78', '32'],
      ['SO40-2D-C32-13', '40', '168', '60', '108', '80', '32'],
      ['SO41-2D-C32-13', '41', '170', '60', '110', '82', '32'],
      ['SO42-2D-C32-13', '42', '182', '70', '112', '84', '40'],
    ],
  },
  {
    name: 'SO43.0-50.0-2D-C32-SOMT15 — Корпуса сверл со сменными пластинами',
    sku: 'SO430-500-2D-C32-SOMT15',
    plate: 'SOMT150510',
    screw: 'M5.0',
    wrench: 'T20',
    rows: [
      ['SO43-2D-C32-15', '43', '184', '70', '114', '86', '40'],
      ['SO44-2D-C32-15', '44', '193', '70', '123', '88', '40'],
      ['SO45-2D-C32-15', '45', '195', '70', '125', '90', '40'],
      ['SO46-2D-C32-15', '46', '197', '70', '127', '92', '40'],
      ['SO47-2D-C32-15', '47', '199', '70', '129', '94', '40'],
      ['SO48-2D-C32-15', '48', '201', '70', '131', '96', '40'],
      ['SO49-2D-C32-15', '49', '203', '70', '133', '98', '40'],
      ['SO50-2D-C32-15', '50', '205', '70', '135', '100', '40'],
    ],
  },
];

function buildSoProduct(group) {
  const plateOption = `${group.plate} - 1 шт`;
  const variations = [];
  for (const row of group.rows) {
    variations.push({ series: row[0], depth: '2D', plate: 'Без пластины' });
    variations.push({ series: row[0], depth: '2D', plate: plateOption });
  }

  return {
    name: group.name,
    sku: group.sku,
    type: 'variable',
    status: 'publish',
    catalog_visibility: 'visible',
    categories: [{ id: INSERT_DRILL_BODY_ID }, { id: DRILLS_ID }],
    images: [],
    short_description: `<p>${group.name} — корпусные сверла серии SO 2D со сменной пластиной ${group.plate}.</p>`,
    description:
      `<p>${group.name} — корпусные сверла серии SO 2D со сменной пластиной ${group.plate}.</p>` +
      stockBlock() +
      '<h2>Характеристики</h2>' +
      specTable([
        ['Тип товара', 'Корпус сверла со сменными пластинами'],
        ['Серия', 'SO'],
        ['Глубина сверления', '2D'],
        ['Пластина', group.plate],
        ['Винт', group.screw],
        ['Ключ', group.wrench],
      ]) +
      '<h2>Параметры</h2>' +
      parametersTable(
        ['Корпус', 'D', 'L', 'L1', 'L2', 'L3', 'Хвостовик d', 'Пластина', 'Винт', 'Ключ'],
        group.rows.map((row) => [...row, group.plate, group.screw, group.wrench]),
      ),
    attributes: [
      { name: 'Серия', visible: true, variation: true, options: group.rows.map((row) => row[0]) },
      { name: 'Глубина сверления', visible: true, variation: true, options: ['2D'] },
      { name: 'Пластина', visible: true, variation: true, options: ['Без пластины', plateOption] },
    ],
    _variations: variations,
  };
}

async function syncSomtVariations(api, productId, rows) {
  await clearVariations(api, productId);
  for (const row of rows) {
    await api.post(`products/${productId}/variations`, {
      regular_price: TEMP_INSERT_PRICE,
      meta_data: cnyMeta(TEMP_INSERT_PRICE),
      description: `<p>d: ${row[1]} мм; t: ${row[2]} мм; R: ${row[3]} мм; d1: ${row[4]} мм; диапазон сверления: ${row[5]} мм.</p>`,
      attributes: [{ name: 'Пластина', option: row[0] }],
    });
  }
}

async function syncSoVariations(api, productId, variations) {
  await clearVariations(api, productId);
  for (const variation of variations) {
    await api.post(`products/${productId}/variations`, {
      regular_price: '',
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

  const payloads = [buildSomtProduct(), ...soGroups.map(buildSoProduct)];
  const report = [];

  for (const payload of payloads) {
    if (!apply) {
      report.push({
        action: 'would-upsert',
        name: payload.name,
        sku: payload.sku,
        variations: payload._rows?.length || payload._variations?.length || 0,
      });
      continue;
    }

    const { product, action } = await upsertProduct(api, payload);
    if (payload._rows) {
      await syncSomtVariations(api, product.id, payload._rows);
      report.push({ action, id: product.id, name: product.name, variations: payload._rows.length });
    } else {
      await syncSoVariations(api, product.id, payload._variations);
      report.push({ action, id: product.id, name: product.name, variations: payload._variations.length });
    }
  }

  const result = { apply, report };
  fs.writeFileSync(path.join(__dirname, '..', '..', 'somt-so-2d-products-report.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
