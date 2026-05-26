const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const TEMPLATE_PRODUCT_ID = 7349;
const CATALOG_IMAGE_HTML =
  '<h2><img class=" wp-image-6911 aligncenter" src="https://dpt-chel.ru/wp-content/uploads/2026/05/wc-300x119.jpg" alt="" width="353" height="140" /></h2>';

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

function formatRange(min, max, suffix = '') {
  return `${min}-${max}${suffix}`;
}

function parametersTable(rows) {
  return (
    '<table class="spec-table">' +
    '<thead><tr>' +
    '<th><h6>Корпус сверла WC</h6></th>' +
    '<th><h6>Глубина сверления</h6></th>' +
    '<th><h6>Диаметр сверления, мм (D)</h6></th>' +
    '<th><h6>Диаметр хвостовика, мм (d)</h6></th>' +
    '<th><h6>Общая длина, мм (L)</h6></th>' +
    '<th><h6>Длина до хвостовика, мм (L1)</h6></th>' +
    '<th><h6>Длина до шейки, мм (L2)</h6></th>' +
    '<th><h6>Длина рабочая, мм (L3)</h6></th>' +
    '<th><h6>Пластина</h6></th>' +
    '</tr></thead><tbody>' +
    rows
      .map(
        (row) =>
          '<tr>' +
          `<td><h6>${row.series}</h6></td>` +
          '<td style="text-align: center;"><h6>3D</h6></td>' +
          `<td style="text-align: center;"><h6>${row.diameter}</h6></td>` +
          `<td style="text-align: center;"><h6>${row.shank}</h6></td>` +
          `<td style="text-align: center;"><h6>${row.L}</h6></td>` +
          `<td style="text-align: center;"><h6>${row.L1}</h6></td>` +
          `<td style="text-align: center;"><h6>${row.L2}</h6></td>` +
          `<td style="text-align: center;"><h6>${row.L3}</h6></td>` +
          `<td style="text-align: center;"><h6>${row.insert}</h6></td>` +
          '</tr>',
      )
      .join('') +
    '</tbody></table>'
  );
}

function shortDescription(name) {
  return `<p>${name} — Корпусное сверло со сменными пластинами, предназначенное для обработки металла на станках с ЧПУ</p>`;
}

function buildDescription(group) {
  const diameterRange = formatRange(group.rangeMin, group.rangeMax, ' мм');
  const weightValues = group.rows.map((row) => row.weight).filter(Boolean);
  const weightRange =
    weightValues.length === 0
      ? 'По каталогу'
      : `${weightValues[0]}-${weightValues[weightValues.length - 1]} кг`;

  return (
    `<p>${group.name} — Корпусное сверло со сменными пластинами, предназначенное для обработки металла на станках с ЧПУ. ` +
    'Оно имеет внутренний подвод смазочно-охлаждающей жидкости (СОЖ) и хвостовик типа Weldon.</p>' +
    '<h2>Особенности</h2>' +
    '<ul class="product-advantages">' +
    '<li>Сверло оснащено сменными твердосплавными пластинами, что позволяет быстро заменять изношенные элементы без необходимости переточки.</li>' +
    '<li>Внутренний подвод СОЖ обеспечивает эффективное охлаждение зоны резания, что повышает производительность и продлевает срок службы инструмента.</li>' +
    '<li>Хвостовик Weldon обеспечивает надёжное крепление в шпинделе станка.</li>' +
    '</ul>' +
    stockBlock() +
    '<h2>Характеристики</h2>' +
    specTable([
      ['Тип товара', 'Корпус сверла со сменными пластинами'],
      ['Серия', 'WC'],
      ['Глубина сверления', '3D'],
      ['Пластина', `<h5>${group.insert}</h5>`],
      ['Винт', group.screw],
      ['Ключ', group.wrench],
      ['Диаметр D', diameterRange],
      ['Вес корпуса', weightRange],
    ]) +
    CATALOG_IMAGE_HTML +
    '<h2>Параметры:</h2>' +
    '<p>&nbsp;</p><p>&nbsp;</p>' +
    parametersTable(group.rows) +
    '<h2>Применение</h2>' +
    `<p>${group.name} используется для сверления отверстий в металлических заготовках. ` +
    'Подходит для обработки стали, чугуна и других материалов, требующих использования сменных пластин.</p>'
  );
}

function buildVariationPayload(series, plateOption) {
  const match = series.match(/^WC(\d+(?:\.\d+)?)/i);
  const diameter = match ? Number(match[1]) : null;
  const price = diameter == null ? null : resolveBodyPrice3D(diameter);
  const priceCny = price == null ? null : Number((price / 12).toFixed(2));

  return {
    regular_price: price == null ? '' : String(price),
    meta_data: price == null ? [] : [{ key: '_price_cny', value: String(priceCny) }],
    attributes: [
      { name: 'Серия', option: series },
      { name: 'Глубина сверления', option: '3D' },
      { name: 'Пластина', option: plateOption },
    ],
  };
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

async function createVariations(api, productId, rows, plateOption) {
  for (const row of rows) {
    await api.post(`products/${productId}/variations`, buildVariationPayload(row.series, 'Без пластины'));
    await api.post(`products/${productId}/variations`, buildVariationPayload(row.series, plateOption));
  }
}

function resolveBodyPrice3D(diameter) {
  const bands = [
    { min: 12.5, max: 20.0, price: 3162 },
    { min: 20.5, max: 25.0, price: 4216 },
    { min: 25.5, max: 30.0, price: 4743 },
    { min: 30.5, max: 35.0, price: 6324 },
    { min: 36.0, max: 40.0, price: 7247 },
    { min: 41.0, max: 45.0, price: 7906 },
    { min: 46.0, max: 50.0, price: 8696 },
    { min: 51.0, max: 55.0, price: 11595 },
    { min: 56.0, max: 60.0, price: 15021 },
  ];

  const band = bands.find((item) => diameter >= item.min && diameter <= item.max);
  return band ? band.price : null;
}

const GROUPS = [
  {
    name: 'WC14.0-19.5-3D-C25 — Корпуса сверл со сменными пластинами',
    rangeMin: '14.0',
    rangeMax: '19.5',
    shank: '25',
    insert: 'WCMX 030208-DG DPM354U',
    plateOption: 'WCMX 030208-DG DPM354U - 10 шт (1 уп)',
    screw: 'M2.5x5 Torx',
    wrench: 'T8',
    rows: [
      ['WC14-03D-C25', '14', '121', '65', '59.5', '43', '0.32'],
      ['WC14.5-03D-C25', '14.5', '121', '65', '59.5', '43.5', '0.32'],
      ['WC15-03D-C25', '15', '123', '67', '61.5', '45', '0.34'],
      ['WC15.5-03D-C25', '15.5', '123', '67', '61.5', '46.5', '0.34'],
      ['WC16-03D-C25', '16', '127', '71', '65.5', '48', '0.34'],
      ['WC16.5-03D-C25', '16.5', '127', '71', '65.5', '49.5', '0.34'],
      ['WC17-03D-C25', '17', '130', '74', '68.5', '51', '0.36'],
      ['WC17.5-03D-C25', '17.5', '130', '74', '68.5', '52.5', '0.36'],
      ['WC18-03D-C25', '18', '133', '77', '71.5', '54', '0.36'],
      ['WC18.5-03D-C25', '18.5', '133', '77', '71.5', '55.5', '0.36'],
      ['WC19-03D-C25', '19', '135', '79', '73.5', '57', '0.38'],
      ['WC19.5-03D-C25', '19.5', '135', '79', '73.5', '58.5', '0.38'],
    ],
  },
  {
    name: 'WC20.0-24.5-3D-C25 — Корпуса сверл со сменными пластинами',
    rangeMin: '20.0',
    rangeMax: '24.5',
    shank: '25',
    insert: 'WCMX 040208-DG DPM354U',
    plateOption: 'WCMX 040208-DG DPM354U - 10 шт (1 уп)',
    screw: 'M2.5x6 Torx',
    wrench: 'T8',
    rows: [
      ['WC20-03D-C25', '20', '139', '83', '77.5', '60', '0.38'],
      ['WC20.5-03D-C25', '20.5', '139', '83', '77.5', '61.5', '0.40'],
      ['WC21-03D-C25', '21', '142', '86', '80.5', '63', '0.40'],
      ['WC21.5-03D-C25', '21.5', '142', '86', '80.5', '64.5', '0.40'],
      ['WC22-03D-C25', '22', '142', '86', '80.5', '66', '0.40'],
      ['WC22.5-03D-C25', '22.5', '142', '86', '80.5', '67.5', '0.42'],
      ['WC23-03D-C25', '23', '148', '92', '86.5', '69', '0.42'],
      ['WC23.5-03D-C25', '23.5', '148', '92', '86.5', '70.5', '0.42'],
      ['WC24-03D-C25', '24', '151', '95', '89.5', '72', '0.42'],
      ['WC24.5-03D-C25', '24.5', '151', '95', '89.5', '73.5', '0.44'],
    ],
  },
  {
    name: 'WC25.0-30.5-3D-C32 — Корпуса сверл со сменными пластинами',
    rangeMin: '25.0',
    rangeMax: '30.5',
    shank: '32',
    insert: 'WCMT 050308-DG DPM354U',
    plateOption: 'WCMT 050308-DG DPM354U - 10 шт (1 уп)',
    screw: 'M3.0x7 Torx',
    wrench: 'T10',
    rows: [
      ['WC25-03D-C32', '25', '160', '100', '94', '75', '0.44'],
      ['WC25.5-03D-C32', '25.5', '160', '100', '94', '76.5', '0.70'],
      ['WC26-03D-C32', '26', '165', '105', '99', '78', '0.74'],
      ['WC26.5-03D-C32', '26.5', '165', '105', '99', '79.5', '0.74'],
      ['WC27-03D-C32', '27', '168', '108', '102', '81', '0.74'],
      ['WC27.5-03D-C32', '27.5', '168', '108', '102', '82.5', '0.76'],
      ['WC28-03D-C32', '28', '169', '109', '103', '84', '0.76'],
      ['WC28.5-03D-C32', '28.5', '169', '109', '103', '85.5', '0.78'],
      ['WC29-03D-C32', '29', '172', '112', '106', '87', '0.78'],
      ['WC29.5-03D-C32', '29.5', '172', '112', '106', '88.5', '0.80'],
      ['WC30-03D-C32', '30', '175', '115', '109', '90', '0.82'],
      ['WC30.5-03D-C32', '30.5', '175', '115', '109', '91.5', '0.82'],
    ],
  },
  {
    name: 'WC31.0-32.5-3D-C32 — Корпуса сверл со сменными пластинами',
    rangeMin: '31.0',
    rangeMax: '32.5',
    shank: '32',
    insert: 'WCMT 06T308-DG DPM354U',
    plateOption: 'WCMT 06T308-DG DPM354U - 10 шт (1 уп)',
    screw: 'M3.5x8 Torx',
    wrench: 'T15',
    rows: [
      ['WC31-03D-C32', '31', '176', '116', '110', '93', '0.84'],
      ['WC31.5-03D-C32', '31.5', '176', '116', '110', '94.5', '0.84'],
      ['WC32-03D-C32', '32', '179', '119', '113', '96', '0.86'],
      ['WC32.5-03D-C32', '32.5', '179', '119', '113', '97.5', '0.86'],
    ],
  },
  {
    name: 'WC33.0-41.0-3D-C32 — Корпуса сверл со сменными пластинами',
    rangeMin: '33.0',
    rangeMax: '41.0',
    shank: '32',
    insert: 'WCMT 06T308-DG DPM354U',
    plateOption: 'WCMT 06T308-DG DPM354U - 10 шт (1 уп)',
    screw: 'M3.5x8 Torx',
    wrench: 'T15',
    rows: [
      ['WC33-03D-C32', '33', '182', '122', '116', '99', '0.90'],
      ['WC33.5-03D-C32', '33.5', '182', '122', '116', '100.5', '0.92'],
      ['WC34-03D-C32', '34', '185', '125', '119', '102', '0.94'],
      ['WC34.5-03D-C32', '34.5', '185', '125', '119', '103.5', '0.96'],
      ['WC35-03D-C32', '35', '188', '128', '122', '105', '0.98'],
      ['WC35.5-03D-C32', '35.5', '188', '128', '122', '106.5', '0.98'],
      ['WC36-03D-C32', '36', '191', '131', '125', '108', '1.00'],
      ['WC36.5-03D-C32', '36.5', '191', '131', '125', '109.5', '1.04'],
      ['WC37-03D-C32', '37', '196', '136', '130', '111', '1.08'],
      ['WC37.5-03D-C32', '37.5', '196', '136', '130', '112.5', '1.10'],
      ['WC38-03D-C32', '38', '199', '139', '133', '114', '1.12'],
      ['WC38.5-03D-C32', '38.5', '199', '139', '133', '115.5', '1.14'],
      ['WC39-03D-C32', '39', '200', '140', '134', '117', '1.16'],
      ['WC39.5-03D-C32', '39.5', '200', '140', '134', '118.5', '1.18'],
      ['WC40-03D-C32', '40', '203', '143', '137', '120', '1.22'],
      ['WC41-03D-C32', '41', '206', '146', '140', '123', '1.28'],
    ],
  },
  {
    name: 'WC42.0-60.0-3D-C40 — Корпуса сверл со сменными пластинами',
    rangeMin: '42.0',
    rangeMax: '60.0',
    shank: '40',
    insert: 'WCMT 080412-DG DPM354U',
    plateOption: 'WCMT 080412-DG DPM354U - 10 шт (1 уп)',
    screw: 'M4.0x10 Torx',
    wrench: 'T15',
    rows: [
      ['WC42-03D-C40', '42', '224', '154', '148', '126', '1.72'],
      ['WC43-03D-C40', '43', '227', '157', '151', '129', '1.74'],
      ['WC44-03D-C40', '44', '230', '160', '154', '132', '1.84'],
      ['WC45-03D-C40', '45', '233', '163', '157', '135', '1.90'],
      ['WC46-03D-C40', '46', '236', '166', '160', '138', '2.00'],
      ['WC47-03D-C40', '47', '239', '169', '163', '141', '2.04'],
      ['WC48-03D-C40', '48', '242', '172', '166', '144', '2.16'],
      ['WC49-03D-C40', '49', '245', '175', '169', '147', '2.24'],
      ['WC50-03D-C40', '50', '248', '178', '172', '150', '2.28'],
      ['WC51-03D-C40', '51', '251', '181', '175', '153', '2.38'],
      ['WC52-03D-C40', '52', '254', '184', '178', '156', '2.48'],
      ['WC53-03D-C40', '53', '257', '187', '181', '159', '2.62'],
      ['WC54-03D-C40', '54', '260', '190', '184', '162', '2.68'],
      ['WC55-03D-C40', '55', '263', '193', '187', '165', '2.78'],
      ['WC56-03D-C40', '56', '266', '196', '190', '168', '2.90'],
      ['WC57-03D-C40', '57', '269', '199', '193', '171', '3.04'],
      ['WC58-03D-C40', '58', '272', '202', '196', '174', '3.14'],
      ['WC59-03D-C40', '59', '275', '205', '199', '177', '3.22'],
      ['WC60-03D-C40', '60', '280', '210', '204', '180', '3.38'],
    ],
  },
  {
    name: 'WC61.0-83.0-3D-C40 — Корпуса сверл со сменными пластинами',
    rangeMin: '61.0',
    rangeMax: '83.0',
    shank: '40',
    insert: 'WCMT 06T308-DG DPM354U',
    plateOption: 'WCMT 06T308-DG DPM354U - 10 шт (1 уп)',
    screw: 'M3.5x8 Torx',
    wrench: 'T15',
    rows: [
      ['WC61-03D-C40', '61', '283', '213', '207', '183', '3.50'],
      ['WC62-03D-C40', '62', '286', '216', '210', '186', '3.64'],
      ['WC63-03D-C40', '63', '289', '219', '213', '189', '3.80'],
      ['WC64-03D-C40', '64', '292', '222', '216', '192', '3.90'],
      ['WC65-03D-C40', '65', '295', '225', '219', '195', '4.04'],
      ['WC66-03D-C40', '66', '298', '228', '222', '198', '4.18'],
      ['WC67-03D-C40', '67', '301', '231', '225', '201', '4.40'],
      ['WC68-03D-C40', '68', '304', '234', '228', '204', '4.48'],
      ['WC69-03D-C40', '69', '307', '237', '231', '207', '4.66'],
      ['WC70-03D-C40', '70', '310', '240', '234', '210', '4.88'],
      ['WC71-03D-C40', '71', '323', '253', '218', '213', ''],
      ['WC72-03D-C40', '72', '323', '256', '221', '216', ''],
      ['WC73-03D-C40', '73', '329', '259', '224', '219', ''],
      ['WC74-03D-C40', '74', '332', '262', '227', '222', ''],
      ['WC75-03D-C40', '75', '335', '265', '230', '225', ''],
      ['WC76-03D-C40', '76', '338', '268', '233', '228', ''],
      ['WC77-03D-C40', '77', '341', '271', '236', '231', ''],
      ['WC78-03D-C40', '78', '344', '274', '239', '234', ''],
      ['WC79-03D-C40', '79', '347', '277', '242', '237', ''],
      ['WC80-03D-C40', '80', '350', '280', '245', '240', ''],
      ['WC81-03D-C40', '81', '353', '283', '248', '243', ''],
      ['WC82-03D-C40', '82', '356', '286', '251', '246', ''],
      ['WC83-03D-C40', '83', '359', '289', '254', '249', ''],
    ],
  },
  {
    name: 'WC84.0-85.0-3D-C40 — Корпуса сверл со сменными пластинами',
    rangeMin: '84.0',
    rangeMax: '85.0',
    shank: '40',
    insert: 'WCMT 080412-DG DPM354U',
    plateOption: 'WCMT 080412-DG DPM354U - 10 шт (1 уп)',
    screw: 'M4.0x10 Torx',
    wrench: 'T15',
    rows: [
      ['WC84-03D-C40', '84', '362', '292', '257', '252', ''],
      ['WC85-03D-C40', '85', '365', '295', '260', '255', ''],
    ],
  },
].map((group) => ({
  ...group,
  rows: group.rows.map(([series, diameter, L, L1, L2, L3, weight]) => ({
    series,
    diameter,
    shank: group.shank,
    L,
    L1,
    L2,
    L3,
    weight,
    insert: group.insert,
  })),
}));

async function main() {
  const apply = process.argv.includes('--apply');
  const onlyArg = process.argv.find((arg) => arg.startsWith('--only='));
  const onlyNames = onlyArg
    ? onlyArg
        .slice('--only='.length)
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean)
    : [];
  const env = readEnv(path.join(__dirname, '.env'));
  const api = new WooCommerceRestApi({
    url: env.WOO_URL,
    consumerKey: env.WOO_CONSUMER_KEY,
    consumerSecret: env.WOO_CONSUMER_SECRET,
    version: env.WOO_VERSION || 'wc/v3',
  });

  const template = (await api.get(`products/${TEMPLATE_PRODUCT_ID}`)).data;
  const report = [];

  for (const group of GROUPS) {
    if (onlyNames.length > 0 && !onlyNames.some((value) => group.name.includes(value))) {
      continue;
    }

    const payload = {
      name: group.name,
      type: 'variable',
      status: 'publish',
      catalog_visibility: 'visible',
      categories: template.categories.map((category) => ({ id: category.id })),
      images: template.images.map((image) => ({ id: image.id })),
      short_description: shortDescription(group.name),
      description: buildDescription(group),
      attributes: [
        {
          name: 'Серия',
          visible: true,
          variation: true,
          options: group.rows.map((row) => row.series),
        },
        {
          name: 'Глубина сверления',
          visible: true,
          variation: true,
          options: ['3D'],
        },
        {
          name: 'Пластина',
          visible: true,
          variation: true,
          options: ['Без пластины', group.plateOption],
        },
      ],
    };

    const existing = await findProductByName(api, group.name);
    if (!apply) {
      report.push({
        action: existing ? 'would-update' : 'would-create',
        name: group.name,
        rows: group.rows.length,
        variations: group.rows.length * 2,
      });
      continue;
    }

    const product = existing
      ? (await api.put(`products/${existing.id}`, payload)).data
      : (await api.post('products', payload)).data;

    await clearVariations(api, product.id);
    await createVariations(api, product.id, group.rows, group.plateOption);

    report.push({
      action: existing ? 'updated' : 'created',
      id: product.id,
      name: product.name,
      rows: group.rows.length,
      variations: group.rows.length * 2,
    });
  }

  const reportPath = path.join(__dirname, '..', '..', 'wc-3d-products-report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ apply, templateId: TEMPLATE_PRODUCT_ID, report }, null, 2));
  console.log(JSON.stringify({ apply, templateId: TEMPLATE_PRODUCT_ID, report }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
