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
          '<td style="text-align: center;"><h6>6D</h6></td>' +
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
      ['Глубина сверления', '6D'],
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

function resolveBodyPrice6D(diameter) {
  const bands = [
    { min: 20.5, max: 25.0, price: 7379 },
    { min: 25.5, max: 30.0, price: 8169 },
    { min: 30.5, max: 35.0, price: 9223 },
    { min: 36.0, max: 40.0, price: 10277 },
    { min: 41.0, max: 45.0, price: 12517 },
    { min: 46.0, max: 50.0, price: 13176 },
  ];
  const band = bands.find((item) => diameter >= item.min && diameter <= item.max);
  return band ? band.price : null;
}

function buildVariationPayload(series, plateOption) {
  const match = series.match(/^WC(\d+(?:\.\d+)?)/i);
  const diameter = match ? Number(match[1]) : null;
  const price = diameter == null ? null : resolveBodyPrice6D(diameter);
  const priceCny = price == null ? null : Number((price / 12).toFixed(2));

  return {
    regular_price: price == null ? '' : String(price),
    meta_data: price == null ? [] : [{ key: '_price_cny', value: String(priceCny) }],
    attributes: [
      { name: 'Серия', option: series },
      { name: 'Глубина сверления', option: '6D' },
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
    name: 'WC22.0-24.0-6D-C25 — Корпуса сверл со сменными пластинами',
    rangeMin: '22.0',
    rangeMax: '24.0',
    shank: '25',
    insert: 'WCMT 040208-DG DPM354U',
    plateOption: 'WCMT 040208-DG DPM354U - 10 шт (1 уп)',
    screw: 'M2.5x6 Torx',
    wrench: 'T8',
    rows: [
      ['WC22-6D-C25', '22', '208', '152', '146.5', '132', ''],
      ['WC23-6D-C25', '23', '217', '161', '155.5', '138', ''],
      ['WC24-6D-C25', '24', '223', '167', '161.5', '144', ''],
    ],
  },
  {
    name: 'WC25.0-30.0-6D-C32 — Корпуса сверл со сменными пластинами',
    rangeMin: '25.0',
    rangeMax: '30.0',
    shank: '32',
    insert: 'WCMT 050308-DG DPM354U',
    plateOption: 'WCMT 050308-DG DPM354U - 10 шт (1 уп)',
    screw: 'M3.0x7 Torx',
    wrench: 'T10',
    rows: [
      ['WC25-6D-C32', '25', '235', '175', '169', '150', '0.84'],
      ['WC26-6D-C32', '26', '243', '183', '177', '156', '0.92'],
      ['WC27-6D-C32', '27', '249', '189', '183', '162', '0.98'],
      ['WC28-6D-C32', '28', '253', '193', '187', '168', '1.00'],
      ['WC29-6D-C32', '29', '259', '199', '193', '174', '1.08'],
      ['WC30-6D-C32', '30', '265', '205', '199', '180', '1.20'],
    ],
  },
  {
    name: 'WC31.0-41.0-6D-C32 — Корпуса сверл со сменными пластинами',
    rangeMin: '31.0',
    rangeMax: '41.0',
    shank: '32',
    insert: 'WCMT 06T308-DG DPM354U',
    plateOption: 'WCMT 06T308-DG DPM354U - 10 шт (1 уп)',
    screw: 'M3.5x8 Torx',
    wrench: 'T15',
    rows: [
      ['WC31-6D-C32', '31', '269', '209', '203', '186', '1.16'],
      ['WC32-6D-C32', '32', '275', '215', '209', '192', '1.22'],
      ['WC33-6D-C32', '33', '281', '221', '215', '198', '1.34'],
      ['WC34-6D-C32', '34', '287', '227', '221', '204', '1.42'],
      ['WC35-6D-C32', '35', '293', '233', '227', '210', '1.44'],
      ['WC36-6D-C32', '36', '299', '239', '233', '216', '1.56'],
      ['WC37-6D-C32', '37', '307', '247', '241', '222', '1.64'],
      ['WC38-6D-C32', '38', '313', '253', '247', '228', '1.68'],
      ['WC39-6D-C32', '39', '317', '257', '251', '234', '1.84'],
      ['WC40-6D-C32', '40', '323', '263', '257', '240', '1.88'],
      ['WC41-6D-C32', '41', '329', '269', '263', '246', ''],
    ],
  },
  {
    name: 'WC42.0-50.0-6D-C40 — Корпуса сверл со сменными пластинами',
    rangeMin: '42.0',
    rangeMax: '50.0',
    shank: '40',
    insert: 'WCMT 080412-DG DPM354U',
    plateOption: 'WCMT 080412-DG DPM354U - 10 шт (1 уп)',
    screw: 'M4.0x10 Torx',
    wrench: 'T15',
    rows: [
      ['WC42-6D-C40', '42', '350', '280', '274', '252', ''],
      ['WC43-6D-C40', '43', '356', '286', '280', '258', ''],
      ['WC44-6D-C40', '44', '362', '292', '286', '264', ''],
      ['WC45-6D-C40', '45', '368', '298', '292', '270', ''],
      ['WC46-6D-C40', '46', '374', '304', '298', '276', ''],
      ['WC47-6D-C40', '47', '380', '310', '304', '282', ''],
      ['WC48-6D-C40', '48', '386', '316', '310', '288', ''],
      ['WC49-6D-C40', '49', '392', '322', '316', '294', ''],
      ['WC50-6D-C40', '50', '398', '328', '322', '300', ''],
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
        { name: 'Глубина сверления', visible: true, variation: true, options: ['6D'] },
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

  const reportPath = path.join(__dirname, '..', '..', 'wc-6d-products-report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ apply, templateId: TEMPLATE_PRODUCT_ID, report }, null, 2));
  console.log(JSON.stringify({ apply, templateId: TEMPLATE_PRODUCT_ID, report }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
