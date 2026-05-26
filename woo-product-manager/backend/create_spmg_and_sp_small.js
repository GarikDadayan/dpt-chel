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

function buildSpmgProductPayload() {
  const variations = [
    ['SPMG030102B', '3.00', '2.40', '0.2', '-', '-', 'T6'],
    ['SPMG040204B', '4.70', '2.40', '0.4', '-', '-', 'T6'],
    ['SPMG050204 PA', '5.00', '2.38', '0.4', '2.25', 'M2.2x5-D27', 'T7'],
    ['SPMG060204 PA', '6.00', '2.38', '0.4', '2.61', 'M2.2x5', 'T7'],
    ['SPMG07T308 PA', '7.94', '3.97', '0.8', '2.85', 'M2.5x8', 'T8'],
    ['SPMG090408 PA', '9.80', '4.30', '0.8', '4.05', 'M3.5x8', 'T15'],
    ['SPMG110408 PA', '11.50', '4.80', '0.8', '4.45', 'M4.0x10', 'T15'],
    ['SPMG140512 PA', '14.30', '5.20', '1.2', '5.75', 'M5.0x11', 'T20'],
  ];

  return {
    name: 'SPMG Сменные пластины',
    sku: 'SPMG-PLATES',
    type: 'variable',
    status: 'publish',
    catalog_visibility: 'visible',
    regular_price: '',
    categories: [{ id: DRILL_INSERTS_ID }, { id: INSERTS_ID }],
    images: [],
    short_description:
      '<p>SPMG — сменные твердосплавные пластины для малых быстросменных сверл серии SP. Добавлены без фото по каталогу.</p>',
    description:
      '<p>SPMG — сменные твердосплавные пластины для малых быстросменных сверл серии SP.</p>' +
      stockBlock() +
      '<h2>Характеристики</h2>' +
      specTable([
        ['Тип товара', 'Сменная пластина'],
        ['Серия', 'SPMG'],
        ['Фото', 'Без фото'],
      ]) +
      '<h2>Параметры</h2>' +
      parametersTable(
        ['Пластина', 'd', 't', 'r', 'd1', 'Винт', 'Ключ'],
        variations.map((row) => row),
      ),
    attributes: [
      { name: 'Пластина', visible: true, variation: true, options: variations.map((row) => row[0]) },
    ],
    _spmgVariations: variations,
  };
}

function buildSpSmallProducts() {
  return [
    {
      name: 'SP8.5-10.0-C20-SP03 — Корпуса сверл со сменными пластинами',
      sku: 'SP85-100-C20-SP03',
      type: 'variable',
      status: 'publish',
      catalog_visibility: 'visible',
      categories: [{ id: INSERT_DRILL_BODY_ID }, { id: DRILLS_ID }],
      images: [],
      short_description:
        '<p>SP8.5-10.0-C20-SP03 — корпусные малые сверла серии SP со сменной пластиной SPMG030102B.</p>',
      description:
        '<p>SP8.5-10.0-C20-SP03 — корпусные малые сверла серии SP со сменной пластиной SPMG030102B.</p>' +
        stockBlock() +
        '<h2>Характеристики</h2>' +
        specTable([
          ['Тип товара', 'Корпус сверла со сменными пластинами'],
          ['Серия', 'SP'],
          ['Глубина сверления', '2D'],
          ['Пластина', 'SPMG030102B'],
          ['Хвостовик', '20'],
          ['Ключ', 'T6'],
        ]) +
        '<h2>Параметры</h2>' +
        parametersTable(
          ['Корпус', 'Глубина', 'Диаметр', 'Эффективная длина', 'Пластина'],
          [
            ['SP8.5-C20-SP03', '2D', '8.5', '17', 'SPMG030102B'],
            ['SP9.0-C20-SP03', '2D', '9.0', '18', 'SPMG030102B'],
            ['SP9.5-C20-SP03', '2D', '9.5', '19', 'SPMG030102B'],
            ['SP10.0-C20-SP03', '2D', '10.0', '20', 'SPMG030102B'],
          ],
        ),
      attributes: [
        { name: 'Серия', visible: true, variation: true, options: ['SP8.5-C20-SP03', 'SP9.0-C20-SP03', 'SP9.5-C20-SP03', 'SP10.0-C20-SP03'] },
        { name: 'Глубина сверления', visible: true, variation: true, options: ['2D'] },
        { name: 'Пластина', visible: true, variation: true, options: ['Без пластины', 'SPMG030102B - 1 шт'] },
      ],
      _variations: [
        { series: 'SP8.5-C20-SP03', depth: '2D', plate: 'Без пластины', price: '3953' },
        { series: 'SP8.5-C20-SP03', depth: '2D', plate: 'SPMG030102B - 1 шт', price: '3953' },
        { series: 'SP9.0-C20-SP03', depth: '2D', plate: 'Без пластины', price: '3953' },
        { series: 'SP9.0-C20-SP03', depth: '2D', plate: 'SPMG030102B - 1 шт', price: '3953' },
        { series: 'SP9.5-C20-SP03', depth: '2D', plate: 'Без пластины', price: '3953' },
        { series: 'SP9.5-C20-SP03', depth: '2D', plate: 'SPMG030102B - 1 шт', price: '3953' },
        { series: 'SP10.0-C20-SP03', depth: '2D', plate: 'Без пластины', price: '3162' },
        { series: 'SP10.0-C20-SP03', depth: '2D', plate: 'SPMG030102B - 1 шт', price: '3162' },
      ],
    },
    {
      name: 'SP10.0-12.0-C20-SP04 — Корпуса сверл со сменными пластинами',
      sku: 'SP100-120-C20-SP04',
      type: 'variable',
      status: 'publish',
      catalog_visibility: 'visible',
      categories: [{ id: INSERT_DRILL_BODY_ID }, { id: DRILLS_ID }],
      images: [],
      short_description:
        '<p>SP10.0-12.0-C20-SP04 — корпусные малые сверла серии SP со сменной пластиной SPMG040204.</p>',
      description:
        '<p>SP10.0-12.0-C20-SP04 — корпусные малые сверла серии SP со сменной пластиной SPMG040204.</p>' +
        stockBlock() +
        '<h2>Характеристики</h2>' +
        specTable([
          ['Тип товара', 'Корпус сверла со сменными пластинами'],
          ['Серия', 'SP'],
          ['Глубина сверления', '2D / 3D / 4D / 5D'],
          ['Пластина', 'SPMG040204'],
          ['Хвостовик', '20'],
          ['Винт', 'M2.2*4`D27'],
          ['Ключ', 'T6'],
        ]) +
        '<h2>Параметры</h2>' +
        parametersTable(
          ['Корпус', 'Диаметр', '2D', '3D', '4D', '5D', 'Пластина'],
          [
            ['SP10.0-C20-SP04', '10.0', '20', '30', '40', '50', 'SPMG040204'],
            ['SP10.5-C20-SP04', '10.5', '21', '31.5', '42', '52.5', 'SPMG040204'],
            ['SP11.0-C20-SP04', '11.0', '22', '33', '44', '55', 'SPMG040204'],
            ['SP11.5-C20-SP04', '11.5', '23', '34.5', '46', '57.5', 'SPMG040204'],
            ['SP12.0-C20-SP04', '12.0', '24', '36', '48', '60', 'SPMG040204'],
          ],
        ),
      attributes: [
        { name: 'Серия', visible: true, variation: true, options: ['SP10.0-C20-SP04', 'SP10.5-C20-SP04', 'SP11.0-C20-SP04', 'SP11.5-C20-SP04', 'SP12.0-C20-SP04'] },
        { name: 'Глубина сверления', visible: true, variation: true, options: ['2D', '3D', '4D', '5D'] },
        { name: 'Пластина', visible: true, variation: true, options: ['Без пластины', 'SPMG040204 - 1 шт'] },
      ],
      _variations: (() => {
        const series = ['SP10.0-C20-SP04', 'SP10.5-C20-SP04', 'SP11.0-C20-SP04', 'SP11.5-C20-SP04', 'SP12.0-C20-SP04'];
        const prices = { '2D': '3162', '3D': '3953', '4D': '4743', '5D': '10541' };
        const rows = [];
        for (const item of series) {
          for (const depth of ['2D', '3D', '4D', '5D']) {
            rows.push({ series: item, depth, plate: 'Без пластины', price: prices[depth] });
            rows.push({ series: item, depth, plate: 'SPMG040204 - 1 шт', price: prices[depth] });
          }
        }
        return rows;
      })(),
    },
  ];
}

async function syncVariations(api, productId, variations) {
  await clearVariations(api, productId);
  for (const variation of variations) {
    const payload = {
      regular_price: variation.price || TEMP_PRICE,
      meta_data: [{ key: '_price_cny', value: String(Number((Number(variation.price || TEMP_PRICE) / 12).toFixed(2))) }],
      attributes: [
        { name: 'Серия', option: variation.series },
        { name: 'Глубина сверления', option: variation.depth },
        { name: 'Пластина', option: variation.plate },
      ],
    };
    await api.post(`products/${productId}/variations`, payload);
  }
}

async function syncSpmgVariations(api, productId, rows) {
  await clearVariations(api, productId);
  for (const row of rows) {
    await api.post(`products/${productId}/variations`, {
      regular_price: TEMP_PRICE,
      meta_data: [{ key: '_price_cny', value: String(Number((Number(TEMP_PRICE) / 12).toFixed(2))) }],
      description: `<p>d: ${row[1]} мм, t: ${row[2]} мм, r: ${row[3]} мм, d1: ${row[4]}, винт: ${row[5]}, ключ: ${row[6]}</p>`,
      attributes: [{ name: 'Пластина', option: row[0] }],
    });
  }
}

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

  const report = [];

  const spmgPayload = buildSpmgProductPayload();
  if (onlyNames.length === 0 || onlyNames.some((value) => spmgPayload.name.includes(value))) {
    if (!apply) {
      report.push({ action: 'would-upsert', name: spmgPayload.name, variations: spmgPayload._spmgVariations.length });
    } else {
      const { product, action } = await upsertVariableProduct(api, spmgPayload);
      await syncSpmgVariations(api, product.id, spmgPayload._spmgVariations);
      report.push({ action, id: product.id, name: product.name, variations: spmgPayload._spmgVariations.length });
    }
  }

  for (const payload of buildSpSmallProducts()) {
    if (onlyNames.length > 0 && !onlyNames.some((value) => payload.name.includes(value))) {
      continue;
    }
    if (!apply) {
      report.push({ action: 'would-upsert', name: payload.name, variations: payload._variations.length });
      continue;
    }
    const { product, action } = await upsertVariableProduct(api, payload);
    await syncVariations(api, product.id, payload._variations);
    report.push({ action, id: product.id, name: product.name, variations: payload._variations.length });
  }

  const reportPath = path.join(__dirname, '..', '..', 'spmg-sp-small-report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ apply, report }, null, 2));
  console.log(JSON.stringify({ apply, report }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
