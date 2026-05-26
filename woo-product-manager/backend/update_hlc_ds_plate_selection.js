const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const HLC_DS_IDS = [4398, 4407, 4416, 4425, 4443, 4454, 4467, 4476];
const FALLBACK_INSERT_PRICE = 1111;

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

function getMeta(entity, key) {
  return (entity.meta_data || []).find((item) => item.key === key)?.value ?? '';
}

function setMeta(metaData, key, value) {
  const next = (metaData || []).filter((item) => item.key !== key);
  next.push({ key, value });
  return next;
}

function toRuNumber(value) {
  return String(value).replace(/\./g, ',');
}

function numericCompare(a, b) {
  return parseFloat(String(a).replace(',', '.')) - parseFloat(String(b).replace(',', '.'));
}

async function getVariations(api, productId) {
  const variations = [];
  for (let page = 1; ; page += 1) {
    const response = await api.get(`products/${productId}/variations`, {
      per_page: 100,
      page,
      orderby: 'id',
      order: 'asc',
    });
    variations.push(...response.data);
    if (response.data.length < 100) break;
  }
  return variations;
}

async function replaceVariations(api, productId, desiredVariations) {
  const existing = await getVariations(api, productId);
  for (const variation of existing) {
    await api.delete(`products/${productId}/variations/${variation.id}`, { force: true });
  }
  const created = [];
  for (const variation of desiredVariations) {
    const response = await api.post(`products/${productId}/variations`, variation);
    created.push({ id: response.data.id, sku: response.data.sku });
  }
  return created;
}

function normalizeRows(product, variations) {
  const byDiameter = new Map();
  for (const variation of variations) {
    const diameterRaw = getMeta(variation, 'diameter_d') || variation.attributes?.find((item) => item.name === 'Диаметр D')?.option || '';
    const diameter = String(diameterRaw).replace(',', '.');
    if (!diameter) continue;

    const current = byDiameter.get(diameter);
    const plateOption = variation.attributes?.find((item) => item.name === 'Пластина')?.option || '';
    const bodyPrice = Number(getMeta(variation, 'body_price') || (plateOption === 'Без пластины' ? variation.regular_price : '0') || '0');
    const fallbackPrice = Number(getMeta(variation, 'insert_price') || FALLBACK_INSERT_PRICE);

    const baseSku =
      getMeta(variation, 'cat_no') ||
      variation.sku.replace(/-PLATE$/, '').replace(/-BODY$/, '');

    const row = current || {
      baseSku,
      diameter,
      d1: getMeta(variation, 'd1'),
      iface: getMeta(variation, 'interface'),
      centerScrew: getMeta(variation, 'center_screw'),
      L: getMeta(variation, 'L'),
      L1: getMeta(variation, 'L1'),
      sideScrew: getMeta(variation, 'side_screw'),
      bodyPrice: bodyPrice || Number(variation.regular_price || '0') || 1680,
      insertPrice: fallbackPrice,
    };

    if (!row.bodyPrice && bodyPrice) row.bodyPrice = bodyPrice;
    if (!row.insertPrice && fallbackPrice) row.insertPrice = fallbackPrice;

    byDiameter.set(diameter, row);
  }

  return [...byDiameter.values()].sort((a, b) => numericCompare(a.diameter, b.diameter));
}

function buildPatch(product, variations) {
  const insert = getMeta(product, 'insert') || getMeta(variations[0] || {}, 'insert') || '';
  const insertInterface = getMeta(product, 'insert_interface') || product.sku.replace('HLC-', '');
  const wrench = getMeta(product, 'wrench') || getMeta(variations[0] || {}, 'wrench') || '';
  const rows = normalizeRows(product, variations);
  const minD = toRuNumber(rows[0]?.diameter || '');
  const maxD = toRuNumber(rows[rows.length - 1]?.diameter || '');
  const plateOption = `1 шт - ${insert}`;

  const productPatch = {
    name: `${product.sku.replace('HLC-', 'HLC ')} Насадная головка`,
    short_description:
      `<p>${product.sku.replace('HLC-', 'HLC ')} Насадная головка — сначала выберите диаметр D, затем комплектацию пластиной.</p>`,
    description:
      `<p>${product.sku.replace('HLC-', 'HLC ')} Насадная головка для корпусов HLC drill. ` +
      'Стоимость отображается после выбора диаметра D и комплектации пластиной.</p>' +
      '<ul class="product-advantages">' +
      '<li>Насадная головка для промышленного сверления</li>' +
      `<li>Посадка пластины: ${insertInterface}</li>` +
      `<li>Подходящая пластина: ${insert}</li>` +
      '<li>Выбор размера головки и пластины выполняется отдельно</li>' +
      `<li>Если цена пластины пока не задана, временно используется ${FALLBACK_INSERT_PRICE} руб.</li>` +
      '</ul>' +
      '<div class="stock-info"><div class="stock-title">Под заказ</div>' +
      '<div class="stock-item">Срок поставки: 21-28 дней</div>' +
      '<div class="stock-item">Прямые поставки от производителя</div></div>' +
      '<h2>Характеристики</h2>' +
      '<table class="spec-table"><tbody>' +
      '<tr><td>Тип товара</td><td>Насадная головка</td></tr>' +
      `<tr><td>Серия</td><td>${product.sku.replace('HLC-', 'HLC ')}</td></tr>` +
      `<tr><td>Диапазон D</td><td>${minD}-${maxD} мм</td></tr>` +
      `<tr><td>Посадка пластины</td><td>${insertInterface}</td></tr>` +
      `<tr><td>Пластина</td><td>${insert}</td></tr>` +
      `<tr><td>Временная цена пластины</td><td>${FALLBACK_INSERT_PRICE} руб.</td></tr>` +
      `<tr><td>Ключ</td><td>${wrench}</td></tr>` +
      '</tbody></table>',
    attributes: [
      {
        name: 'Диаметр D',
        visible: true,
        variation: true,
        options: rows.map((row) => toRuNumber(row.diameter)),
      },
      {
        name: 'Пластина',
        visible: true,
        variation: true,
        options: ['Без пластины', plateOption],
      },
    ],
    meta_data: setMeta(setMeta(setMeta(product.meta_data, 'insert', insert), 'insert_interface', insertInterface), 'wrench', wrench),
  };

  const desiredVariations = [];
  for (const row of rows) {
    const baseMeta = [
      { key: 'cat_no', value: row.baseSku },
      { key: 'diameter_d', value: row.diameter },
      { key: 'd1', value: row.d1 },
      { key: 'interface', value: row.iface },
      { key: 'center_screw', value: row.centerScrew },
      { key: 'insert_interface', value: insertInterface },
      { key: 'insert', value: insert },
      { key: 'L', value: row.L },
      { key: 'L1', value: row.L1 },
      { key: 'side_screw', value: row.sideScrew },
      { key: 'wrench', value: wrench },
      { key: 'body_price', value: String(row.bodyPrice) },
      { key: 'insert_price', value: String(row.insertPrice || FALLBACK_INSERT_PRICE) },
    ];

    desiredVariations.push({
      regular_price: String(row.bodyPrice),
      sku: row.baseSku,
      attributes: [
        { name: 'Диаметр D', option: toRuNumber(row.diameter) },
        { name: 'Пластина', option: 'Без пластины' },
      ],
      description:
        `<p>Артикул: ${row.baseSku}; Тип: насадная головка; Диаметр: ${toRuNumber(row.diameter)}; ` +
        `D1: ${toRuNumber(row.d1)}; Исполнение: ${row.iface}; Центральный винт: ${row.centerScrew}; ` +
        `Пластина: без пластины; L: ${toRuNumber(row.L)}; L1: ${toRuNumber(row.L1)}; Боковой винт: ${row.sideScrew}; ` +
        `Ключ: ${wrench}; Цена корпуса: ${row.bodyPrice} руб.</p>`,
      meta_data: [...baseMeta, { key: 'insert_qty', value: '0' }],
    });

    desiredVariations.push({
      regular_price: String(Number(row.bodyPrice) + Number(row.insertPrice || FALLBACK_INSERT_PRICE)),
      sku: `${row.baseSku}-PLATE`,
      attributes: [
        { name: 'Диаметр D', option: toRuNumber(row.diameter) },
        { name: 'Пластина', option: plateOption },
      ],
      description:
        `<p>Артикул: ${row.baseSku}; Тип: насадная головка; Диаметр: ${toRuNumber(row.diameter)}; ` +
        `D1: ${toRuNumber(row.d1)}; Исполнение: ${row.iface}; Центральный винт: ${row.centerScrew}; ` +
        `Пластина: ${insert}; Количество пластин: 1 шт; L: ${toRuNumber(row.L)}; L1: ${toRuNumber(row.L1)}; ` +
        `Боковой винт: ${row.sideScrew}; Ключ: ${wrench}; Цена корпуса: ${row.bodyPrice} руб.; ` +
        `Цена пластины: ${row.insertPrice || FALLBACK_INSERT_PRICE} руб.</p>`,
      meta_data: [...baseMeta, { key: 'insert_qty', value: '1' }],
    });
  }

  return { productPatch, desiredVariations };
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

  for (const id of HLC_DS_IDS) {
    const product = (await api.get(`products/${id}`)).data;
    const variations = await getVariations(api, id);
    const { productPatch, desiredVariations } = buildPatch(product, variations);
    report.push({
      id,
      sku: product.sku,
      oldVariations: variations.length,
      newVariations: desiredVariations.length,
      insert: getMeta(product, 'insert') || getMeta(variations[0] || {}, 'insert') || '',
    });

    if (apply) {
      await api.put(`products/${id}`, productPatch);
      await replaceVariations(api, id, desiredVariations);
    }
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'hlc-ds-plate-selection-report.json'),
    JSON.stringify(report, null, 2),
  );

  console.log(JSON.stringify({
    products: report.length,
    oldVariations: report.reduce((sum, item) => sum + item.oldVariations, 0),
    newVariations: report.reduce((sum, item) => sum + item.newVariations, 0),
    apply,
  }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data?.message || error.message || String(error));
  process.exit(1);
});
