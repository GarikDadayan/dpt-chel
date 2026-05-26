const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const DRILLS_ID = 27;
const INSERT_DRILL_BODY_ID = 44;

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

async function getProductBySku(api, sku) {
  const response = await api.get('products', { sku, status: 'any', per_page: 100 });
  return response.data.find((product) => product.sku === sku) || null;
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

function productPayload({ sku, name, title, insertType, insert, screw, wrench, diameterExample, catalogExample }) {
  const description =
    `<p>${title} — корпус быстросменного сверла Dx2 со сменной пластиной. ` +
    'Карточка создана как шаблон для дальнейшего заполнения всей серии по каталогу.</p>' +
    '<ul class="product-advantages">' +
    '<li>Серия быстросменных сверл Dx2</li>' +
    `<li>Тип пластины: ${insertType}</li>` +
    '<li>Точность по каталогу: 0 - ±0,15 мм</li>' +
    '<li>Подходит для станков с ЧПУ и серийной обработки</li>' +
    '</ul>' +
    stockBlock() +
    '<h2>Характеристики</h2>' +
    specTable([
      ['Тип товара', 'Корпус сверла для сменной пластины'],
      ['Серия', title],
      ['Глубина сверления', 'Dx2'],
      ['Пластина', insert],
      ['Винт', screw],
      ['Ключ', wrench],
      ['Диаметр D', diameterExample],
      ['Пример артикула из каталога', catalogExample],
    ]) +
    '<h2>Описание</h2>' +
    `<p>${title} используется с пластинами ${insertType}. ` +
    'Размеры D, L, L1, L2, L3, d и вес будут добавляться по строкам каталога после проверки шаблона.</p>';

  return {
    name,
    sku,
    type: 'simple',
    status: 'publish',
    catalog_visibility: 'visible',
    regular_price: '1111',
    short_description:
      `<p>${title} — шаблон карточки корпуса сверла Dx2 со сменной пластиной ${insertType}. ` +
      'После проверки добавим все размеры серии.</p>',
    description,
    categories: [{ id: DRILLS_ID }, { id: INSERT_DRILL_BODY_ID }],
    meta_data: [
      { key: 'temporary_price', value: 'true' },
      { key: '_price_cny', value: '92.58' },
      { key: 'series', value: title },
      { key: 'insert', value: insert },
      { key: 'screw', value: screw },
      { key: 'wrench', value: wrench },
    ],
    attributes: [
      { name: 'Серия', visible: true, variation: false, options: [title] },
      { name: 'Глубина сверления', visible: true, variation: false, options: ['Dx2'] },
      { name: 'Пластина', visible: true, variation: false, options: [insert] },
    ],
  };
}

async function upsertProduct(api, config) {
  const payload = productPayload(config);
  const existing = await getProductBySku(api, config.sku);
  const response = existing
    ? await api.put(`products/${existing.id}`, payload)
    : await api.post('products', payload);

  return {
    id: response.data.id,
    sku: response.data.sku,
    name: response.data.name,
    action: existing ? 'updated' : 'created',
    categories: response.data.categories.map((category) => ({ id: category.id, name: category.name })),
  };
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

  const configs = [
    {
      sku: 'WC-DX2-TEMPLATE',
      name: 'WC W Insert Fast Drill Bit Корпус сверла',
      title: 'WC W Insert Fast Drill Bit',
      insertType: 'W-образная пластина',
      insert: 'W insert',
      screw: 'По каталогу',
      wrench: 'По каталогу',
      diameterExample: '14-14,5 мм',
      catalogExample: 'WC14-02D-C25 / WC14.5-02D-C25',
    },
    {
      sku: 'SP-DX2-TEMPLATE',
      name: 'SP S Insert Fast Drill Bit Корпус сверла',
      title: 'SP S Insert Fast Drill Bit',
      insertType: 'S-образная пластина',
      insert: 'SPMG',
      screw: 'По каталогу',
      wrench: 'По каталогу',
      diameterExample: '12,5-13,5 мм',
      catalogExample: 'SP12.5-02D-C20 / SP13-02D-C20 / SP13.5-02D-C20',
    },
  ];

  const report = [];
  if (apply) {
    for (const config of configs) {
      report.push(await upsertProduct(api, config));
    }
  } else {
    report.push(...configs.map((config) => ({ sku: config.sku, name: config.name, action: 'would-upsert' })));
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'wc-sp-template-products-report.json'),
    JSON.stringify({ apply, report }, null, 2),
  );

  console.log(JSON.stringify({ apply, report }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
