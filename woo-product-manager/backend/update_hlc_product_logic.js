const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const HLC_DRILL_IDS = [4484, 4493, 4502, 4511];
const HLC_DS_IDS = [4398, 4407, 4416, 4425, 4443, 4454, 4467, 4476];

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

function toRuNumber(value) {
  return String(value).replace(/\./g, ',');
}

function getMeta(variation, key) {
  return (variation.meta_data || []).find((item) => item.key === key)?.value ?? '';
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

function buildDrillProductPatch(product, variations) {
  const depth = product.sku.replace('HLC-DRILL-', '');
  const normalized = variations.map((variation) => {
    const ds = (variation.sku.match(/(DS\d+)$/) || [null, getMeta(variation, 'cat_no')])[1];
    return {
      id: variation.id,
      sku: variation.sku,
      ds,
      D: getMeta(variation, 'D'),
      L1: getMeta(variation, 'L1'),
      L2: getMeta(variation, 'L2'),
      Ls: getMeta(variation, 'Ls'),
      regular_price: variation.regular_price,
    };
  });

  normalized.sort((a, b) => numericCompare(a.ds.replace('DS', ''), b.ds.replace('DS', '')));

  const tableRows = normalized
    .map(
      (row) =>
        `<tr><td>${row.ds}</td><td>${toRuNumber(row.D)}</td><td>${toRuNumber(row.L1)}</td><td>${toRuNumber(row.L2)}</td><td>${toRuNumber(row.Ls)}</td></tr>`,
    )
    .join('');

  const name = `HLC drill ${depth} Корпус сверла`;
  const description =
    `<p>${name} — корпус сверла со сменными головками серии HLC drill с глубиной ${depth}. ` +
    'В одном товаре собраны варианты по артикулу DS, а нужный размер выбирается из списка ниже.</p>' +
    '<ul class="product-advantages">' +
    `<li>Глубина сверления: ${depth}</li>` +
    '<li>Корпус сверла со сменными головками для станков с ЧПУ</li>' +
    '<li>Подбор по артикулу DS и габаритам</li>' +
    '<li>Вариации только по корпусу, без выбора пластины</li>' +
    '</ul>' +
    '<div class="stock-info"><div class="stock-title">Под заказ</div>' +
    '<div class="stock-item">Срок поставки: 21-28 дней</div>' +
    '<div class="stock-item">Прямые поставки от производителя</div></div>' +
    '<h2>Характеристики</h2>' +
    '<table class="spec-table"><tbody>' +
    '<tr><td>Тип товара</td><td>Корпус сверла со сменными головками</td></tr>' +
    '<tr><td>Серия</td><td>HLC drill</td></tr>' +
    `<tr><td>Глубина сверления</td><td>${depth}</td></tr>` +
    `<tr><td>Количество вариантов</td><td>${normalized.length}</td></tr>` +
    '</tbody></table>' +
    '<h2>Размеры и варианты</h2>' +
    '<table class="spec-table"><thead><tr><th>Артикул</th><th>D</th><th>L1</th><th>L2</th><th>Ls</th></tr></thead><tbody>' +
    tableRows +
    '</tbody></table>' +
    '<h2>Доставка и оплата</h2>' +
    '<div class="delivery-box"><p><strong>Доставка:</strong> по России транспортными компаниями.<br>' +
    '<strong>Срок поставки:</strong> 21-28 дней.<br>' +
    '<strong>Оплата:</strong> безналичный расчет.<br>' +
    '<strong>Подбор:</strong> поможем подобрать подходящий корпус по длине и артикулу.</p></div>';

  const productPatch = {
    name,
    description,
    short_description: `<p>${name} — выбор варианта корпуса по артикулу DS.</p>`,
    attributes: [
      {
        name: 'Артикул DS',
        visible: true,
        variation: true,
        options: normalized.map((row) => row.ds),
      },
    ],
  };

  const variationPatches = normalized.map((row) => ({
    id: row.id,
    attributes: [{ name: 'Артикул DS', option: row.ds }],
    description:
      `<p>Артикул: ${row.ds}; Тип: корпус сверла; Глубина сверления: ${depth}; ` +
      `D: ${toRuNumber(row.D)}; L1: ${toRuNumber(row.L1)}; L2: ${toRuNumber(row.L2)}; Ls: ${toRuNumber(row.Ls)}</p>`,
  }));

  return { productPatch, variationPatches };
}

function buildHeadProductPatch(product, variations) {
  const insertInterface =
    (product.meta_data || []).find((item) => item.key === 'insert_interface')?.value || product.sku.replace('HLC-', '');
  const insert = (product.meta_data || []).find((item) => item.key === 'insert')?.value || '';
  const wrench = (product.meta_data || []).find((item) => item.key === 'wrench')?.value || '';

  const normalized = variations.map((variation) => ({
    id: variation.id,
    sku: variation.sku,
    diameter: getMeta(variation, 'diameter_d') || (variation.sku.match(/HLC(\d+(?:\.\d+)?)$/) || [null, ''])[1],
    d1: getMeta(variation, 'd1'),
    iface: getMeta(variation, 'interface'),
    centerScrew: getMeta(variation, 'center_screw'),
    L: getMeta(variation, 'L'),
    L1: getMeta(variation, 'L1'),
    sideScrew: getMeta(variation, 'side_screw'),
  }));

  normalized.sort((a, b) => numericCompare(a.diameter, b.diameter));

  const minD = toRuNumber(normalized[0]?.diameter || '');
  const maxD = toRuNumber(normalized[normalized.length - 1]?.diameter || '');

  const tableRows = normalized
    .map(
      (row) =>
        `<tr><td>${toRuNumber(row.sku)}</td><td>${toRuNumber(row.diameter)}</td><td>${toRuNumber(row.d1)}</td><td>${row.iface}</td><td>${toRuNumber(
          row.centerScrew,
        )}</td><td>${insertInterface}</td><td>${toRuNumber(row.L)}</td><td>${toRuNumber(row.L1)}</td><td>${toRuNumber(row.sideScrew)}</td></tr>`,
    )
    .join('');

  const name = `${product.sku.replace('HLC-', 'HLC ')} Насадная головка`;
  const description =
    `<p>${name} — насадная головка для корпусов HLC drill. ` +
    'В одном товаре собраны размеры этой группы, а нужный вариант выбирается по диаметру D.</p>' +
    '<ul class="product-advantages">' +
    '<li>Насадная головка для промышленного сверления</li>' +
    `<li>Посадка пластины: ${insertInterface}</li>` +
    `<li>Подходящая пластина: ${insert}</li>` +
    '<li>Подходит для корпусов HLC drill</li>' +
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
    `<tr><td>Ключ</td><td>${wrench}</td></tr>` +
    '</tbody></table>' +
    '<h2>Размеры и варианты</h2>' +
    '<table class="spec-table"><thead><tr><th>Артикул</th><th>Диаметр D</th><th>D1</th><th>Исполнение</th><th>Центральный винт</th><th>Посадка пластины</th><th>L</th><th>L1</th><th>Боковой винт</th></tr></thead><tbody>' +
    tableRows +
    '</tbody></table>' +
    '<h2>Доставка и оплата</h2>' +
    '<div class="delivery-box"><p><strong>Доставка:</strong> по России транспортными компаниями.<br>' +
    '<strong>Срок поставки:</strong> 21-28 дней.<br>' +
    '<strong>Оплата:</strong> безналичный расчет.<br>' +
    '<strong>Подбор:</strong> поможем подобрать совместимую головку и пластину.</p></div>';

  const productPatch = {
    name,
    description,
    short_description: `<p>${name} — выбор размера насадной головки по диаметру D.</p>`,
    attributes: [
      {
        name: 'Диаметр D',
        visible: true,
        variation: true,
        options: normalized.map((row) => toRuNumber(row.diameter)),
      },
    ],
  };

  const variationPatches = normalized.map((row) => ({
    id: row.id,
    attributes: [{ name: 'Диаметр D', option: toRuNumber(row.diameter) }],
    description:
      `<p>Артикул: ${toRuNumber(row.sku)}; Тип: насадная головка; Диаметр: ${toRuNumber(row.diameter)}; ` +
      `D1: ${toRuNumber(row.d1)}; Исполнение: ${row.iface}; Центральный винт: ${toRuNumber(row.centerScrew)}; ` +
      `Посадка пластины: ${insertInterface}; Пластина: ${insert}; L: ${toRuNumber(row.L)}; L1: ${toRuNumber(row.L1)}; ` +
      `Боковой винт: ${toRuNumber(row.sideScrew)}; Ключ: ${wrench}</p>`,
  }));

  return { productPatch, variationPatches };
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

  for (const id of HLC_DRILL_IDS) {
    const product = (await api.get(`products/${id}`)).data;
    const variations = await getVariations(api, id);
    const { productPatch, variationPatches } = buildDrillProductPatch(product, variations);
    report.push({ id, sku: product.sku, type: 'drill-body', variationUpdates: variationPatches.length });
    if (apply) {
      await api.put(`products/${id}`, productPatch);
      await api.post(`products/${id}/variations/batch`, { update: variationPatches });
    }
  }

  for (const id of HLC_DS_IDS) {
    const product = (await api.get(`products/${id}`)).data;
    const variations = await getVariations(api, id);
    const { productPatch, variationPatches } = buildHeadProductPatch(product, variations);
    report.push({ id, sku: product.sku, type: 'head', variationUpdates: variationPatches.length });
    if (apply) {
      await api.put(`products/${id}`, productPatch);
      await api.post(`products/${id}/variations/batch`, { update: variationPatches });
    }
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'hlc-product-logic-update-report.json'),
    JSON.stringify(report, null, 2),
  );

  console.log(JSON.stringify({ updatedProducts: report.length, updatedVariations: report.reduce((n, r) => n + r.variationUpdates, 0) }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data?.message || error.message || String(error));
  process.exit(1);
});
