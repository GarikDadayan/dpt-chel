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

const innerRows = [
  ['880-010203N', '12.0-13.5'],
  ['880-020204N', '14.0-16.0'],
  ['880-030305N', '16.5-19.5'],
  ['880-040305N', '20.0-23.5'],
  ['880-050305N', '24.0-29.5'],
  ['880-060406N', '30.0-35.0'],
  ['880-070406N', '36.0-43.0'],
  ['880-080508N', '44.0-52.0'],
  ['880-090608N', '53.0-63.0'],
];

const outerRows = [
  ['880-010203E', '12.0-13.5'],
  ['880-020204E', '14.0-16.0'],
  ['880-030305E', '16.5-19.5'],
  ['880-040305E', '20.0-23.5'],
  ['880-050305E', '24.0-29.5'],
  ['880-060406E', '30.0-35.0'],
  ['880-070406E', '36.0-43.0'],
  ['880-080508E', '44.0-52.0'],
  ['880-090608E', '53.0-63.0'],
];

function buildInsertProduct(name, sku, series, rows) {
  return {
    name,
    sku,
    type: 'variable',
    status: 'publish',
    catalog_visibility: 'visible',
    categories: [{ id: DRILL_INSERTS_ID }, { id: INSERTS_ID }],
    images: [],
    short_description: `<p>${series} — сменные твердосплавные пластины для сверл серии 880.</p>`,
    description:
      `<p>${series} — сменные твердосплавные пластины для сверл серии 880.</p>` +
      stockBlock() +
      '<h2>Характеристики</h2>' +
      specTable([
        ['Тип товара', 'Сменная пластина'],
        ['Серия', series],
      ]) +
      '<h2>Параметры</h2>' +
      parametersTable(['Пластина', 'Диапазон сверления'], rows),
    attributes: [{ name: 'Пластина', visible: true, variation: true, options: rows.map((row) => row[0]) }],
    _rows: rows,
  };
}

const bodyGroups = [
  {
    name: '880-12.0-13.5-3D — Корпуса сверл со сменными пластинами',
    sku: '880-120-135-3D',
    inner: '880-010203N',
    outer: '880-010203E',
    screw: 'M1.8x4.2',
    wrench: 'T6',
    rows: [
      ['880-12-3D-C20', '12', '122', '66', '41', '36', '20'],
      ['880-12.5-3D-C25', '12.5', '123.5', '67.5', '41.5', '37.5', '20'],
      ['880-13-3D-C25', '13', '125', '69', '44', '39', '20'],
      ['880-13.5-3D-C25', '13.5', '126.5', '70.5', '45', '40.5', '20'],
    ],
  },
  {
    name: '880-14.0-16.0-3D-C25 — Корпуса сверл со сменными пластинами',
    sku: '880-140-160-3D-C25',
    inner: '880-020204N',
    outer: '880-020204E',
    screw: 'M1.8x4.2',
    wrench: 'T6',
    rows: [
      ['880-14-3D-C25', '14', '128', '72', '47', '42', '25'],
      ['880-14.5-3D-C25', '14.5', '129.5', '73.5', '48.5', '43.5', '25'],
      ['880-15-3D-C25', '15', '131', '75', '50', '45', '25'],
      ['880-15.5-3D-C25', '15.5', '132.5', '76.5', '51.5', '46.5', '25'],
      ['880-16-3D-C25', '16', '134', '78', '53', '48', '25'],
    ],
  },
  {
    name: '880-16.5-19.5-3D-C25 — Корпуса сверл со сменными пластинами',
    sku: '880-165-195-3D-C25',
    inner: '880-030305N',
    outer: '880-030305E',
    screw: 'M2.0x5',
    wrench: 'T6',
    rows: [
      ['880-16.5-3D-C25', '16.5', '135.5', '79.5', '54.5', '49.5', '25'],
      ['880-17-3D-C25', '17', '137', '81', '56', '51', '25'],
      ['880-17.5-3D-C25', '17.5', '138.5', '82.5', '57.5', '52.5', '25'],
      ['880-18-3D-C25', '18', '140', '84', '59', '54', '25'],
      ['880-18.5-3D-C25', '18.5', '141.5', '85.5', '60.5', '55.5', '25'],
      ['880-19-3D-C25', '19', '143', '87', '62', '57', '25'],
      ['880-19.5-3D-C25', '19.5', '144.5', '88.5', '63.5', '58.5', '25'],
    ],
  },
  {
    name: '880-20.0-23.5-3D-C25 — Корпуса сверл со сменными пластинами',
    sku: '880-200-235-3D-C25',
    inner: '880-040305N',
    outer: '880-040305E',
    screw: 'M2.2x5',
    wrench: 'T7',
    rows: [
      ['880-20-3D-C25', '20', '146', '90', '65', '60', '25'],
      ['880-20.5-3D-C25', '20.5', '147.5', '91.5', '66.5', '61.5', '25'],
      ['880-21-3D-C25', '21', '158', '98', '68', '63', '25'],
      ['880-21.5-3D-C25', '21.5', '159.5', '99.5', '69.5', '64.5', '25'],
      ['880-22-3D-C25', '22', '161', '101', '71', '66', '25'],
      ['880-22.5-3D-C25', '22.5', '162.5', '102.5', '72.5', '67.5', '25'],
      ['880-23-3D-C25', '23', '164', '104', '74', '69', '25'],
      ['880-23.5-3D-C25', '23.5', '165.5', '105.5', '75.5', '70.5', '25'],
    ],
  },
  {
    name: '880-24.0-29.5-3D — Корпуса сверл со сменными пластинами',
    sku: '880-240-295-3D',
    inner: '880-050305N',
    outer: '880-050305E',
    screw: 'M2.5x6',
    wrench: 'T8',
    rows: [
      ['880-24-3D-C25', '24', '167', '107', '77', '72', '25'],
      ['880-24.5-3D-C25', '24.5', '168.5', '108.5', '78.5', '73.5', '25'],
      ['880-25-3D-C32', '25', '170', '110', '80', '75', '32'],
      ['880-25.5-3D-C32', '25.5', '171.5', '111.5', '81.5', '76.5', '32'],
      ['880-26-3D-C32', '26', '173', '113', '83', '78', '32'],
      ['880-26.5-3D-C32', '26.5', '174.5', '114.5', '84.5', '79.5', '32'],
      ['880-27-3D-C32', '27', '176', '116', '86', '81', '32'],
      ['880-27.5-3D-C32', '27.5', '177.5', '117.5', '87.5', '82.5', '32'],
      ['880-28-3D-C32', '28', '179', '119', '89', '84', '32'],
      ['880-28.5-3D-C32', '28.5', '180.5', '120.5', '90.5', '85.5', '32'],
      ['880-29-3D-C32', '29', '182', '121', '92', '87', '32'],
      ['880-29.5-3D-C32', '29.5', '183.5', '122.5', '93.5', '88.5', '32'],
    ],
  },
  {
    name: '880-30.0-35.0-3D-C32 — Корпуса сверл со сменными пластинами',
    sku: '880-300-350-3D-C32',
    inner: '880-060406N',
    outer: '880-060406E',
    screw: 'M3.5x8',
    wrench: 'T15',
    rows: [
      ['880-30-3D-C32', '30', '185', '125', '95', '90', '32'],
      ['880-30.5-3D-C32', '30.5', '186.5', '126.5', '96.5', '91.5', '32'],
      ['880-31-3D-C32', '31', '188', '128', '98', '93', '32'],
      ['880-31.5-3D-C32', '31.5', '189.5', '129.5', '99.5', '94.5', '32'],
      ['880-32-3D-C32', '32', '191', '131', '101', '96', '32'],
      ['880-33-3D-C32', '33', '194', '134', '104', '99', '32'],
      ['880-34-3D-C32', '34', '197', '137', '107', '102', '32'],
      ['880-35-3D-C32', '35', '200', '140', '110', '105', '32'],
    ],
  },
  {
    name: '880-36.0-42.0-3D — Корпуса сверл со сменными пластинами',
    sku: '880-360-420-3D',
    inner: '880-070406N',
    outer: '880-070406E',
    screw: 'M5.0x11',
    wrench: 'T20',
    rows: [
      ['880-36-3D-C32', '36', '203', '143', '113', '108', '32'],
      ['880-37-3D-C32', '37', '206', '146', '116', '111', '32'],
      ['880-38-3D-C32', '38', '209', '149', '119', '114', '32'],
      ['880-39-3D-C32', '39', '212', '152', '122', '117', '32'],
      ['880-40-3D-C32', '40', '215', '155', '125', '120', '32'],
      ['880-41-3D-C32', '41', '218', '158', '128', '123', '32'],
      ['880-42-3D-C40', '42', '221', '161', '131', '126', '40'],
    ],
  },
  {
    name: '880-43.0-50.0-3D-C40 — Корпуса сверл со сменными пластинами',
    sku: '880-430-500-3D-C40',
    inner: '880-080508N',
    outer: '880-080508E',
    screw: 'M6.0x14.2',
    wrench: 'T25',
    rows: [
      ['880-43-3D-C40', '43', '239', '169', '134', '129', '40'],
      ['880-44-3D-C40', '44', '242', '172', '137', '132', '40'],
      ['880-45-3D-C40', '45', '245', '175', '140', '135', '40'],
      ['880-46-3D-C40', '46', '248', '178', '143', '138', '40'],
      ['880-47-3D-C40', '47', '251', '181', '146', '141', '40'],
      ['880-48-3D-C40', '48', '254', '184', '149', '144', '40'],
      ['880-49-3D-C40', '49', '257', '187', '152', '147', '40'],
      ['880-50-3D-C40', '50', '260', '190', '155', '150', '40'],
    ],
  },
  {
    name: '880-51.0-63.0-3D-C40 — Корпуса сверл со сменными пластинами',
    sku: '880-510-630-3D-C40',
    inner: '880-090608N',
    outer: '880-090608E',
    screw: 'M6.0x14.2',
    wrench: 'T30',
    rows: [
      ['880-51-3D-C40', '51', '263', '193', '158', '153', '40'],
      ['880-52-3D-C40', '52', '266', '196', '161', '156', '40'],
      ['880-53-3D-C40', '53', '269', '199', '164', '159', '40'],
      ['880-54-3D-C40', '54', '272', '202', '167', '162', '40'],
      ['880-55-3D-C40', '55', '275', '205', '170', '165', '40'],
      ['880-56-3D-C40', '56', '278', '208', '173', '168', '40'],
      ['880-57-3D-C40', '57', '281', '211', '176', '171', '40'],
      ['880-58-3D-C40', '58', '284', '214', '179', '174', '40'],
      ['880-59-3D-C40', '59', '287', '217', '182', '177', '40'],
      ['880-60-3D-C40', '60', '290', '220', '185', '180', '40'],
      ['880-61-3D-C40', '61', '293', '223', '188', '183', '40'],
      ['880-62-3D-C40', '62', '296', '226', '191', '186', '40'],
      ['880-63-3D-C40', '63', '299', '229', '194', '189', '40'],
    ],
  },
];

function buildBodyProduct(group) {
  const innerOption = `${group.inner} - 1 шт`;
  const outerOption = `${group.outer} - 1 шт`;
  const variations = [];
  for (const row of group.rows) {
    variations.push({
      series: row[0],
      depth: '3D',
      inner: 'Без внутренней пластины',
      outer: 'Без наружной пластины',
    });
    variations.push({
      series: row[0],
      depth: '3D',
      inner: innerOption,
      outer: outerOption,
    });
  }

  return {
    name: group.name,
    sku: group.sku,
    type: 'variable',
    status: 'publish',
    catalog_visibility: 'visible',
    categories: [{ id: INSERT_DRILL_BODY_ID }, { id: DRILLS_ID }],
    images: [],
    short_description: `<p>${group.name} — корпусные сверла серии 880 3D со сменными внутренней и наружной пластинами.</p>`,
    description:
      `<p>${group.name} — корпусные сверла серии 880 3D со сменными внутренней и наружной пластинами.</p>` +
      stockBlock() +
      '<h2>Характеристики</h2>' +
      specTable([
        ['Тип товара', 'Корпус сверла со сменными пластинами'],
        ['Серия', '880'],
        ['Глубина сверления', '3D'],
        ['Внутренняя пластина', group.inner],
        ['Наружная пластина', group.outer],
        ['Винт', group.screw],
        ['Ключ', group.wrench],
      ]) +
      '<h2>Параметры</h2>' +
      parametersTable(
        ['Корпус', 'D', 'L', 'L1', 'L2', 'L3', 'Хвостовик d', 'Внутренняя пластина', 'Наружная пластина', 'Винт', 'Ключ'],
        group.rows.map((row) => [...row, group.inner, group.outer, group.screw, group.wrench]),
      ),
    attributes: [
      { name: 'Серия', visible: true, variation: true, options: group.rows.map((row) => row[0]) },
      { name: 'Глубина сверления', visible: true, variation: true, options: ['3D'] },
      { name: 'Внутренняя пластина', visible: true, variation: true, options: ['Без внутренней пластины', innerOption] },
      { name: 'Наружная пластина', visible: true, variation: true, options: ['Без наружной пластины', outerOption] },
    ],
    _variations: variations,
  };
}

async function syncInsertVariations(api, productId, rows) {
  await clearVariations(api, productId);
  for (const row of rows) {
    await api.post(`products/${productId}/variations`, {
      regular_price: TEMP_PRICE,
      meta_data: cnyMeta(TEMP_PRICE),
      description: `<p>Диапазон сверления: ${row[1]} мм.</p>`,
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
        { name: 'Внутренняя пластина', option: row.inner },
        { name: 'Наружная пластина', option: row.outer },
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

  const payloads = [
    buildInsertProduct('880N Внутренние сменные пластины', '880N-PLATES', '880N', innerRows),
    buildInsertProduct('880E Наружные сменные пластины', '880E-PLATES', '880E', outerRows),
    ...bodyGroups.map(buildBodyProduct),
  ];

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
      await syncInsertVariations(api, product.id, payload._rows);
      report.push({ action, id: product.id, name: product.name, variations: payload._rows.length });
    } else {
      await syncBodyVariations(api, product.id, payload._variations);
      report.push({ action, id: product.id, name: product.name, variations: payload._variations.length });
    }
  }

  const result = { apply, report };
  fs.writeFileSync(path.join(__dirname, '..', '..', '880-series-products-report.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
