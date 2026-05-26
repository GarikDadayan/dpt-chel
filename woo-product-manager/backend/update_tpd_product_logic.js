const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const TPD_IDS = [
  4593, 4597, 4601, 4605, 4609, 4613, 4617, 4621, 4625, 4629, 4633, 4637,
  4641, 4645, 4649, 4653, 4657, 4661, 4665, 4669, 4673, 4677, 4681,
];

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

function getMeta(variation, key) {
  return (variation.meta_data || []).find((item) => item.key === key)?.value ?? '';
}

function getAttributeOption(variation, name) {
  return (variation.attributes || []).find((item) => item.name === name)?.option ?? '';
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

function buildPatch(product, variations) {
  const base = product.sku;
  const suitableInsert =
    (product.attributes || []).find((attribute) => attribute.name === 'Пластина')?.options?.[0] || base;

  const normalized = variations.map((variation) => ({
    id: variation.id,
    sku: variation.sku,
    label: getAttributeOption(variation, 'Вариация'),
    D: getMeta(variation, 'diameter_d'),
    L: getMeta(variation, 'length_l'),
    t: getMeta(variation, 'thickness_t'),
    drillDiameter: getMeta(variation, 'drill_diameter'),
    screw: getMeta(variation, 'screw'),
    wrench: getMeta(variation, 'wrench'),
    torque: getMeta(variation, 'torque'),
    sourceTpdbSku: getMeta(variation, 'source_tpdb_sku'),
  }));

  const rows = normalized
    .map((item) => {
      const depth = item.label.split(' ').slice(-1)[0];
      const body = item.label.replace(` ${depth}`, '');
      return `<tr><td>${item.label}</td><td>${body}</td><td>${depth}</td></tr>`;
    })
    .join('');

  const description =
    `<p>${base} Корпус сверла — корпус сверла под пластину ${suitableInsert}. ` +
    'В этой карточке собраны все подходящие корпуса TPDB по размерам и глубине сверления.</p>' +
    '<ul class="product-advantages">' +
    '<li>Корпус сверла серии TPDB</li>' +
    '<li>В одной карточке собраны все подходящие корпуса TPDB</li>' +
    `<li>Подходящая пластина: ${suitableInsert}</li>` +
    '<li>Подходит для станков с ЧПУ и серийной обработки</li>' +
    '</ul>' +
    '<div class="stock-info"><div class="stock-title">Под заказ</div>' +
    '<div class="stock-item">Срок поставки: 21-28 дней</div>' +
    '<div class="stock-item">Прямые поставки от производителя</div></div>' +
    '<h2>Характеристики</h2>' +
    '<table class="spec-table"><tbody>' +
    '<tr><td>Тип товара</td><td>Корпус сверла для сменной пластины</td></tr>' +
    `<tr><td>Подходящая пластина</td><td>${suitableInsert}</td></tr>` +
    `<tr><td>D</td><td>${normalized[0]?.D || ''}</td></tr>` +
    `<tr><td>L</td><td>${normalized[0]?.L || ''}</td></tr>` +
    `<tr><td>t</td><td>${normalized[0]?.t || ''}</td></tr>` +
    `<tr><td>Диаметр сверла</td><td>${normalized[0]?.drillDiameter || ''}</td></tr>` +
    `<tr><td>Винт</td><td>${normalized[0]?.screw || ''}</td></tr>` +
    `<tr><td>Ключ</td><td>${normalized[0]?.wrench || ''}</td></tr>` +
    `<tr><td>Момент</td><td>${normalized[0]?.torque || ''}</td></tr>` +
    '</tbody></table>' +
    '<h2>Доступные варианты</h2>' +
    '<table class="spec-table"><thead><tr><th>Вариация</th><th>Корпус TPDB</th><th>Глубина</th></tr></thead><tbody>' +
    rows +
    '</tbody></table>';

  const productPatch = {
    name: `${base} Корпус сверла`,
    short_description: `<p>${base} Корпус сверла — подходящая пластина ${suitableInsert}, внутри собраны все подходящие корпуса TPDB.</p>`,
    description,
    categories: [{ id: 44 }, { id: 27 }],
    attributes: [
      {
        name: 'Вариация',
        visible: true,
        variation: true,
        options: normalized.map((item) => item.label),
      },
    ],
  };

  const variationPatches = normalized.map((item) => ({
    id: item.id,
    attributes: [{ name: 'Вариация', option: item.label }],
    description:
      `<p>Артикул: ${base}; Тип: корпус сверла; Вариация: ${item.label}; Подходящая пластина: ${suitableInsert}; ` +
      `D: ${item.D}; L: ${item.L}; t: ${item.t}; Диаметр сверла: ${item.drillDiameter}; ` +
      `Винт: ${item.screw}; Ключ: ${item.wrench}; Момент: ${item.torque}; Корпус TPDB: ${item.sourceTpdbSku}</p>`,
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

  for (const id of TPD_IDS) {
    const product = (await api.get(`products/${id}`)).data;
    const variations = await getVariations(api, id);
    const { productPatch, variationPatches } = buildPatch(product, variations);
    report.push({ id, sku: product.sku, variations: variationPatches.length });
    if (apply) {
      await api.put(`products/${id}`, productPatch);
      await api.post(`products/${id}/variations/batch`, { update: variationPatches });
    }
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'tpd-product-logic-update-report.json'),
    JSON.stringify(report, null, 2),
  );

  console.log(JSON.stringify({ updatedProducts: report.length, updatedVariations: report.reduce((sum, item) => sum + item.variations, 0) }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data?.message || error.message || String(error));
  process.exit(1);
});
