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
          '<td style="text-align: center;"><h6>4D</h6></td>' +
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

function buildDescription(group) {
  const weights = group.rows.map((row) => row.weight).filter(Boolean);
  const weightRange = weights.length ? `${weights[0]}-${weights[weights.length - 1]} кг` : 'По каталогу';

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
      ['Глубина сверления', '4D'],
      ['Пластина', `<h5>${group.insert}</h5>`],
      ['Винт', group.screw],
      ['Ключ', group.wrench],
      ['Диаметр D', `${group.rangeMin}-${group.rangeMax} мм`],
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

function resolveBodyPrice4D(diameter) {
  const bands = [
    { min: 12.5, max: 14.0, price: 3689 },
    { min: 14.5, max: 20.0, price: 3689 },
    { min: 20.5, max: 25.0, price: 5007 },
    { min: 25.5, max: 30.0, price: 5402 },
    { min: 30.5, max: 35.0, price: 7247 },
    { min: 36.0, max: 40.0, price: 7906 },
    { min: 41.0, max: 45.0, price: 8696 },
    { min: 46.0, max: 50.0, price: 10541 },
    { min: 51.0, max: 55.0, price: 14230 },
    { min: 56.0, max: 60.0, price: 18446 },
  ];
  const band = bands.find((item) => diameter >= item.min && diameter <= item.max);
  return band ? band.price : null;
}

function buildVariationPayload(series, plateOption) {
  const match = series.match(/^WC(\d+(?:\.\d+)?)/i);
  const diameter = match ? Number(match[1]) : null;
  const price = diameter == null ? null : resolveBodyPrice4D(diameter);
  const priceCny = price == null ? null : Number((price / 12).toFixed(2));

  return {
    regular_price: price == null ? '' : String(price),
    meta_data: price == null ? [] : [{ key: '_price_cny', value: String(priceCny) }],
    attributes: [
      { name: 'Серия', option: series },
      { name: 'Глубина сверления', option: '4D' },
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

const GROUPS = [
  {
    name: 'WC14.0-19.5-4D-C25 — Корпуса сверл со сменными пластинами',
    rangeMin: '14.0',
    rangeMax: '19.5',
    shank: '25',
    insert: 'WCMT 030208-DG DPM354U',
    plateOption: 'WCMT 030208-DG DPM354U - 10 шт (1 уп)',
    screw: 'M2.5x5 Torx',
    wrench: 'T8',
    rows: [
      ['WC14-04D-C25', '14', '134', '78', '72.5', '56', '0.30'],
      ['WC14.5-04D-C25', '14.5', '135.5', '79.5', '74', '58', '0.30'],
      ['WC15-04D-C25', '15', '138', '82', '76.5', '60', '0.32'],
      ['WC15.5-04D-C25', '15.5', '138', '82', '76.5', '62', '0.32'],
      ['WC16-04D-C25', '16', '143', '87', '81.5', '64', '0.36'],
      ['WC16.5-04D-C25', '16.5', '143', '87', '81.5', '66', '0.36'],
      ['WC17-04D-C25', '17', '147', '91', '85.5', '68', '0.36'],
      ['WC17.5-04D-C25', '17.5', '147', '91', '85.5', '70', '0.36'],
      ['WC18-04D-C25', '18', '151', '95', '89.5', '72', '0.38'],
      ['WC18.5-04D-C25', '18.5', '151', '95', '89.5', '74', '0.38'],
      ['WC19-04D-C25', '19', '154', '98', '92.5', '76', '0.40'],
      ['WC19.5-04D-C25', '19.5', '154', '98', '92.5', '78', '0.40'],
    ],
  },
  {
    name: 'WC20.0-23.5-4D-C25 — Корпуса сверл со сменными пластинами',
    rangeMin: '20.0',
    rangeMax: '23.5',
    shank: '25',
    insert: 'WCMT 040208-DG DPM354U',
    plateOption: 'WCMT 040208-DG DPM354U - 10 шт (1 уп)',
    screw: 'M2.5x6 Torx',
    wrench: 'T8',
    rows: [
      ['WC20-04D-C25', '20', '159', '103', '97.5', '80', '0.42'],
      ['WC20.5-04D-C25', '20.5', '159', '103', '97.5', '82', '0.42'],
      ['WC21-04D-C25', '21', '163', '107', '101.5', '84', '0.42'],
      ['WC21.5-04D-C25', '21.5', '163', '107', '101.5', '86', '0.44'],
      ['WC22-04D-C25', '22', '164', '108', '102.5', '88', '0.44'],
      ['WC22.5-04D-C25', '22.5', '164', '108', '102.5', '90', '0.44'],
      ['WC23-04D-C25', '23', '171', '115', '109.5', '92', '0.48'],
      ['WC23.5-04D-C25', '23.5', '171', '115', '109.5', '94', '0.48'],
    ],
  },
  {
    name: 'WC24.0-30.5-4D-C32 — Корпуса сверл со сменными пластинами',
    rangeMin: '24.0',
    rangeMax: '30.5',
    shank: '32',
    insert: 'WCMT 050308-DG DPM354U',
    plateOption: 'WCMT 050308-DG DPM354U - 10 шт (1 уп)',
    screw: 'M3.0x7 Torx',
    wrench: 'T10',
    rows: [
      ['WC24-04D-C32', '24', '175', '119', '113.5', '96', '0.52'],
      ['WC24.5-04D-C32', '24.5', '175', '119', '113.5', '98', '0.64'],
      ['WC25-04D-C32', '25', '185', '125', '119', '100', '0.74'],
      ['WC25.5-04D-C32', '25.5', '185', '125', '119', '102', '0.80'],
      ['WC26-04D-C32', '26', '191', '131', '125', '104', '0.80'],
      ['WC26.5-04D-C32', '26.5', '191', '131', '125', '106', '0.80'],
      ['WC27-04D-C32', '27', '195', '135', '129', '108', '0.84'],
      ['WC27.5-04D-C32', '27.5', '195', '135', '129', '110', '0.84'],
      ['WC28-04D-C32', '28', '197', '137', '131', '112', '0.84'],
      ['WC28.5-04D-C32', '28.5', '197', '137', '131', '114', '0.86'],
      ['WC29-04D-C32', '29', '201', '141', '135', '116', '0.88'],
      ['WC29.5-04D-C32', '29.5', '201', '141', '135', '118', '0.88'],
      ['WC30-04D-C32', '30', '205', '145', '139', '120', '0.94'],
      ['WC30.5-04D-C32', '30.5', '205', '145', '139', '122', '0.94'],
    ],
  },
  {
    name: 'WC31.0-41.0-4D-C32 — Корпуса сверл со сменными пластинами',
    rangeMin: '31.0',
    rangeMax: '41.0',
    shank: '32',
    insert: 'WCMT 06T308-DG DPM354U',
    plateOption: 'WCMT 06T308-DG DPM354U - 10 шт (1 уп)',
    screw: 'M3.5x8 Torx',
    wrench: 'T15',
    rows: [
      ['WC31-04D-C32', '31', '207', '147', '141', '124', '0.96'],
      ['WC31.5-04D-C32', '31.5', '207', '147', '141', '126', '0.98'],
      ['WC32-04D-C32', '32', '211', '151', '145', '128', '0.98'],
      ['WC32.5-04D-C32', '32.5', '211', '151', '145', '130', '1.02'],
      ['WC33-04D-C32', '33', '215', '155', '149', '132', '1.02'],
      ['WC33.5-04D-C32', '33.5', '215', '155', '149', '134', '1.04'],
      ['WC34-04D-C32', '34', '219', '159', '153', '136', '1.06'],
      ['WC34.5-04D-C32', '34.5', '219', '159', '153', '138', '1.08'],
      ['WC35-04D-C32', '35', '223', '163', '157', '140', '1.12'],
      ['WC35.5-04D-C32', '35.5', '223', '163', '157', '142', '1.14'],
      ['WC36-04D-C32', '36', '227', '167', '161', '144', '1.18'],
      ['WC36.5-04D-C32', '36.5', '227', '167', '161', '146', '1.20'],
      ['WC37-04D-C32', '37', '233', '173', '167', '148', '1.24'],
      ['WC37.5-04D-C32', '37.5', '233', '173', '167', '150', '1.26'],
      ['WC38-04D-C32', '38', '237', '177', '171', '152', '1.32'],
      ['WC38.5-04D-C32', '38.5', '237', '177', '171', '154', '1.32'],
      ['WC39-04D-C32', '39', '239', '179', '173', '156', '1.36'],
      ['WC39.5-04D-C32', '39.5', '239', '179', '173', '158', '1.38'],
      ['WC40-04D-C32', '40', '243', '183', '177', '160', '1.44'],
      ['WC41-04D-C32', '41', '247', '187', '181', '164', '1.52'],
    ],
  },
  {
    name: 'WC42.0-60.0-4D-C40 — Корпуса сверл со сменными пластинами',
    rangeMin: '42.0',
    rangeMax: '60.0',
    shank: '40',
    insert: 'WCMT 080412-DG DPM354U',
    plateOption: 'WCMT 080412-DG DPM354U - 10 шт (1 уп)',
    screw: 'M4.0x10 Torx',
    wrench: 'T15',
    rows: [
      ['WC42-04D-C40', '42', '266', '196', '190', '168', '1.94'],
      ['WC43-04D-C40', '43', '270', '200', '194', '172', '2.04'],
      ['WC44-04D-C40', '44', '274', '204', '198', '176', '2.10'],
      ['WC45-04D-C40', '45', '278', '208', '202', '180', '2.16'],
      ['WC46-04D-C40', '46', '282', '212', '206', '184', '2.28'],
      ['WC47-04D-C40', '47', '286', '216', '210', '188', '2.42'],
      ['WC48-04D-C40', '48', '290', '220', '214', '192', '2.50'],
      ['WC49-04D-C40', '49', '294', '224', '218', '196', '2.60'],
      ['WC50-04D-C40', '50', '298', '228', '222', '200', '2.70'],
      ['WC51-04D-C40', '51', '302', '232', '226', '204', '2.84'],
      ['WC52-04D-C40', '52', '306', '236', '230', '208', '2.96'],
      ['WC53-04D-C40', '53', '310', '240', '234', '212', '3.10'],
      ['WC54-04D-C40', '54', '314', '244', '238', '216', '3.22'],
      ['WC55-04D-C40', '55', '318', '248', '242', '220', '3.34'],
      ['WC56-04D-C40', '56', '322', '252', '246', '224', '3.42'],
      ['WC57-04D-C40', '57', '326', '256', '250', '228', '3.62'],
      ['WC58-04D-C40', '58', '330', '260', '254', '232', '3.94'],
      ['WC59-04D-C40', '59', '334', '264', '258', '236', '4.02'],
      ['WC60-04D-C40', '60', '340', '270', '264', '240', '4.18'],
    ],
  },
  {
    name: 'WC61.0-75.0-4D-C40 — Корпуса сверл со сменными пластинами',
    rangeMin: '61.0',
    rangeMax: '75.0',
    shank: '40',
    insert: 'WCMT 06T308-DG DPM354U',
    plateOption: 'WCMT 06T308-DG DPM354U - 10 шт (1 уп)',
    screw: 'M3.5x8 Torx',
    wrench: 'T15',
    rows: [
      ['WC61-04D-C40', '61', '344', '274', '268', '244', '4.38'],
      ['WC62-04D-C40', '62', '348', '278', '272', '248', '4.54'],
      ['WC63-04D-C40', '63', '352', '282', '276', '252', '4.74'],
      ['WC64-04D-C40', '64', '356', '286', '280', '256', '4.86'],
      ['WC65-04D-C40', '65', '360', '290', '284', '260', '5.10'],
      ['WC66-04D-C40', '66', '364', '294', '288', '264', '5.24'],
      ['WC67-04D-C40', '67', '368', '298', '292', '268', '5.46'],
      ['WC68-04D-C40', '68', '372', '302', '296', '272', '5.70'],
      ['WC69-04D-C40', '69', '376', '306', '300', '276', '5.86'],
      ['WC70-04D-C40', '70', '380', '310', '304', '280', '6.08'],
      ['WC71-04D-C40', '71', '394', '324', '289', '284', ''],
      ['WC72-04D-C40', '72', '398', '328', '293', '288', ''],
      ['WC73-04D-C40', '73', '402', '332', '297', '292', ''],
      ['WC74-04D-C40', '74', '406', '336', '301', '296', ''],
      ['WC75-04D-C40', '75', '410', '340', '305', '300', ''],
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
    const payload = {
      name: group.name,
      type: 'variable',
      status: 'publish',
      catalog_visibility: 'visible',
      categories: template.categories.map((category) => ({ id: category.id })),
      images: template.images.map((image) => ({ id: image.id })),
      short_description: `<p>${group.name} — Корпусное сверло со сменными пластинами, предназначенное для обработки металла на станках с ЧПУ</p>`,
      description: buildDescription(group),
      attributes: [
        { name: 'Серия', visible: true, variation: true, options: group.rows.map((row) => row.series) },
        { name: 'Глубина сверления', visible: true, variation: true, options: ['4D'] },
        { name: 'Пластина', visible: true, variation: true, options: ['Без пластины', group.plateOption] },
      ],
    };

    const existing = await findProductByName(api, group.name);
    if (!apply) {
      report.push({ action: existing ? 'would-update' : 'would-create', name: group.name, rows: group.rows.length, variations: group.rows.length * 2 });
      continue;
    }

    const product = existing
      ? (await api.put(`products/${existing.id}`, payload)).data
      : (await api.post('products', payload)).data;

    await clearVariations(api, product.id);
    await createVariations(api, product.id, group.rows, group.plateOption);

    report.push({ action: existing ? 'updated' : 'created', id: product.id, name: product.name, rows: group.rows.length, variations: group.rows.length * 2 });
  }

  const reportPath = path.join(__dirname, '..', '..', 'wc-4d-products-report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ apply, templateId: TEMPLATE_PRODUCT_ID, report }, null, 2));
  console.log(JSON.stringify({ apply, templateId: TEMPLATE_PRODUCT_ID, report }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
