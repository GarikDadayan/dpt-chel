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
          '<td style="text-align: center;"><h6>5D</h6></td>' +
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
      ['Глубина сверления', '5D'],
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

function resolveBodyPrice5D(diameter) {
  const bands = [
    { min: 14.5, max: 20.0, price: 6852 },
    { min: 20.5, max: 25.0, price: 7379 },
    { min: 25.5, max: 30.0, price: 8433 },
    { min: 30.5, max: 35.0, price: 9487 },
    { min: 36.0, max: 40.0, price: 10277 },
    { min: 41.0, max: 45.0, price: 12649 },
    { min: 46.0, max: 50.0, price: 13703 },
    { min: 51.0, max: 55.0, price: 16203 },
    { min: 56.0, max: 60.0, price: 18703 },
  ];
  const band = bands.find((item) => diameter >= item.min && diameter <= item.max);
  return band ? band.price : null;
}

function buildVariationPayload(series, plateOption) {
  const match = series.match(/^WC(\d+(?:\.\d+)?)/i);
  const diameter = match ? Number(match[1]) : null;
  const price = diameter == null ? null : resolveBodyPrice5D(diameter);
  const priceCny = price == null ? null : Number((price / 12).toFixed(2));

  return {
    regular_price: price == null ? '' : String(price),
    meta_data: price == null ? [] : [{ key: '_price_cny', value: String(priceCny) }],
    attributes: [
      { name: 'Серия', option: series },
      { name: 'Глубина сверления', option: '5D' },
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
    name: 'WC15.0-19.0-5D-C25 — Корпуса сверл со сменными пластинами',
    rangeMin: '15.0',
    rangeMax: '19.0',
    shank: '25',
    insert: 'WCMT 030208-DG DPM354U',
    plateOption: 'WCMT 030208-DG DPM354U - 10 шт (1 уп)',
    screw: 'M2.5x6 Torx',
    wrench: 'T8',
    rows: [
      ['WC15-05D-C25', '15', '153', '97', '91.5', '75', '0.36'],
      ['WC16-05D-C25', '16', '159', '103', '97.5', '80', '0.38'],
      ['WC17-05D-C25', '17', '164', '108', '102.5', '85', '0.38'],
      ['WC18-05D-C25', '18', '169', '113', '107.5', '90', '0.40'],
      ['WC19-05D-C25', '19', '173', '117', '111.5', '95', '0.42'],
    ],
  },
  {
    name: 'WC20.0-24.0-5D-C32 — Корпуса сверл со сменными пластинами',
    rangeMin: '20.0',
    rangeMax: '24.0',
    shank: '32',
    insert: 'WCMT 040208-DG DPM354U',
    plateOption: 'WCMT 040208-DG DPM354U - 10 шт (1 уп)',
    screw: 'M2.5x6 Torx',
    wrench: 'T8',
    rows: [
      ['WC20-05D-C32', '20', '179', '123', '117.5', '100', '0.46'],
      ['WC21-05D-C32', '21', '184', '128', '122.5', '105', '0.46'],
      ['WC22-05D-C32', '22', '186', '130', '124.5', '110', '0.50'],
      ['WC23-05D-C32', '23', '194', '138', '132.5', '115', '0.52'],
      ['WC24-05D-C32', '24', '199', '143', '137.5', '120', '0.54'],
    ],
  },
  {
    name: 'WC25.0-30.0-5D-C32 — Корпуса сверл со сменными пластинами',
    rangeMin: '25.0',
    rangeMax: '30.0',
    shank: '32',
    insert: 'WCMT 050308-DG DPM354U',
    plateOption: 'WCMT 050308-DG DPM354U - 10 шт (1 уп)',
    screw: 'M3.0x7 Torx',
    wrench: 'T10',
    rows: [
      ['WC25-05D-C32', '25', '210', '150', '144', '125', '0.58'],
      ['WC26-05D-C32', '26', '217', '157', '151', '130', '0.86'],
      ['WC27-05D-C32', '27', '222', '162', '156', '135', '0.90'],
      ['WC28-05D-C32', '28', '225', '165', '159', '140', '0.94'],
      ['WC29-05D-C32', '29', '230', '170', '164', '145', '0.94'],
      ['WC30-05D-C32', '30', '235', '175', '169', '150', '1.04'],
    ],
  },
  {
    name: 'WC31.0-41.0-5D-C32 — Корпуса сверл со сменными пластинами',
    rangeMin: '31.0',
    rangeMax: '41.0',
    shank: '32',
    insert: 'WCMT 06T308-DG DPM354U',
    plateOption: 'WCMT 06T308-DG DPM354U - 10 шт (1 уп)',
    screw: 'M3.5x8 Torx',
    wrench: 'T15',
    rows: [
      ['WC31-05D-C32', '31', '238', '178', '172', '155', '1.08'],
      ['WC32-05D-C32', '32', '243', '183', '177', '160', '1.08'],
      ['WC33-05D-C32', '33', '248', '188', '182', '165', '1.14'],
      ['WC34-05D-C32', '34', '253', '193', '187', '170', '1.20'],
      ['WC35-05D-C32', '35', '258', '198', '192', '175', '1.28'],
      ['WC36-05D-C32', '36', '263', '203', '197', '180', '1.36'],
      ['WC37-05D-C32', '37', '270', '210', '204', '185', '1.46'],
      ['WC38-05D-C32', '38', '275', '215', '209', '190', '1.50'],
      ['WC39-05D-C32', '39', '278', '218', '212', '195', '1.58'],
      ['WC40-05D-C32', '40', '283', '223', '217', '200', '1.68'],
      ['WC41-05D-C32', '41', '288', '228', '222', '205', '1.80'],
    ],
  },
  {
    name: 'WC42.0-60.0-5D-C40 — Корпуса сверл со сменными пластинами',
    rangeMin: '42.0',
    rangeMax: '60.0',
    shank: '40',
    insert: 'WCMT 080412-DG DPM354U',
    plateOption: 'WCMT 080412-DG DPM354U - 10 шт (1 уп)',
    screw: 'M4.0x10 Torx',
    wrench: 'T15',
    rows: [
      ['WC42-05D-C40', '42', '308', '238', '232', '210', '2.26'],
      ['WC43-05D-C40', '43', '313', '243', '237', '215', '2.56'],
      ['WC44-05D-C40', '44', '318', '248', '242', '220', '2.44'],
      ['WC45-05D-C40', '45', '323', '253', '247', '225', '2.50'],
      ['WC46-05D-C40', '46', '328', '258', '252', '230', '2.68'],
      ['WC47-05D-C40', '47', '333', '263', '257', '235', '2.82'],
      ['WC48-05D-C40', '48', '338', '268', '262', '240', '2.88'],
      ['WC49-05D-C40', '49', '343', '273', '267', '245', '3.04'],
      ['WC50-05D-C40', '50', '348', '278', '272', '250', '3.30'],
      ['WC51-05D-C40', '51', '353', '283', '277', '255', '3.40'],
      ['WC52-05D-C40', '52', '358', '288', '282', '260', '3.46'],
      ['WC53-05D-C40', '53', '363', '293', '287', '265', '3.74'],
      ['WC54-05D-C40', '54', '368', '298', '292', '270', '3.98'],
      ['WC55-05D-C40', '55', '373', '303', '297', '275', '4.00'],
      ['WC56-05D-C40', '56', '378', '308', '302', '280', '4.26'],
      ['WC57-05D-C40', '57', '383', '313', '307', '285', '4.50'],
      ['WC58-05D-C40', '58', '388', '318', '312', '290', '4.60'],
      ['WC59-05D-C40', '59', '393', '323', '317', '295', '4.72'],
      ['WC60-05D-C40', '60', '400', '330', '324', '300', '4.90'],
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
      short_description: `<p>${group.name} — Корпусное сверло со сменными пластинами, предназначенное для обработки металла на станках с ЧПУ</p>`,
      description: buildDescription(group),
      attributes: [
        { name: 'Серия', visible: true, variation: true, options: group.rows.map((row) => row.series) },
        { name: 'Глубина сверления', visible: true, variation: true, options: ['5D'] },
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

  const reportPath = path.join(__dirname, '..', '..', 'wc-5d-products-report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ apply, templateId: TEMPLATE_PRODUCT_ID, report }, null, 2));
  console.log(JSON.stringify({ apply, templateId: TEMPLATE_PRODUCT_ID, report }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
