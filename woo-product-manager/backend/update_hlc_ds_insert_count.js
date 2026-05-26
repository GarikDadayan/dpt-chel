const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const HLC_DS_IDS = [4398, 4407, 4416, 4425, 4443, 4454, 4467, 4476];
const INSERT_PRICE = 1111;
const INSERT_COUNT_OPTIONS = [0, 1, 2, 3, 4];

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

function getMeta(source, key) {
  return (source.meta_data || []).find((item) => item.key === key)?.value ?? '';
}

function getAttrOption(source, name) {
  return (source.attributes || []).find((item) => item.name === name)?.option ?? '';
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
  const insertCode = getMeta(product, 'insert');
  const baseRows = variations.map((variation) => ({
    oldId: variation.id,
    sku: variation.sku,
    diameter: getAttrOption(variation, 'Диаметр D'),
    regularPrice: parseFloat(String(variation.regular_price || variation.price || '0').replace(',', '.')) || 0,
    d1: getMeta(variation, 'd1'),
    iface: getMeta(variation, 'interface'),
    centerScrew: getMeta(variation, 'center_screw'),
    L: getMeta(variation, 'L'),
    L1: getMeta(variation, 'L1'),
    sideScrew: getMeta(variation, 'side_screw'),
    wrench: getMeta(variation, 'wrench'),
    insertInterface: getMeta(variation, 'insert_interface') || getMeta(product, 'insert_interface'),
  }));

  const uniqueBase = [];
  const seen = new Set();
  for (const row of baseRows) {
    const key = `${row.sku}|${row.diameter}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueBase.push(row);
    }
  }

  const productPatch = {
    short_description:
      `<p>${product.name} — выбор размера насадной головки и количества пластин. ` +
      `Пластина ${insertCode} временно рассчитана по ${INSERT_PRICE} руб/шт.</p>`,
    description: (product.description || '').replace(
      '</ul>',
      `<li>Цена пластины ${insertCode}: ${INSERT_PRICE} руб/шт до уточнения прайса</li></ul>`,
    ),
    attributes: [
      {
        name: 'Диаметр D',
        visible: true,
        variation: true,
        options: uniqueBase.map((row) => row.diameter),
      },
      {
        name: 'Количество пластин',
        visible: true,
        variation: true,
        options: INSERT_COUNT_OPTIONS.map((count) => `${count} шт`),
      },
    ],
  };

  const createVariations = [];
  for (const row of uniqueBase) {
    for (const count of INSERT_COUNT_OPTIONS) {
      const finalPrice = row.regularPrice + count * INSERT_PRICE;
      createVariations.push({
        regular_price: String(finalPrice),
        sku: `${row.sku}-INS${count}`,
        attributes: [
          { name: 'Диаметр D', option: row.diameter },
          { name: 'Количество пластин', option: `${count} шт` },
        ],
        description:
          `<p>Артикул: ${row.sku}; Тип: насадная головка; Диаметр: ${row.diameter}; ` +
          `Количество пластин: ${count} шт; Пластина: ${insertCode}; Цена пластины: ${INSERT_PRICE} руб/шт; ` +
          `D1: ${row.d1}; Исполнение: ${row.iface}; Центральный винт: ${row.centerScrew}; ` +
          `Посадка пластины: ${row.insertInterface}; L: ${row.L}; L1: ${row.L1}; Боковой винт: ${row.sideScrew}; Ключ: ${row.wrench}</p>`,
        meta_data: [
          { key: 'cat_no', value: row.sku },
          { key: 'insert_count', value: String(count) },
          { key: 'insert_code', value: insertCode },
          { key: 'insert_unit_price_rub', value: String(INSERT_PRICE) },
        ],
      });
    }
  }

  return {
    productPatch,
    deleteIds: variations.map((variation) => variation.id),
    createVariations,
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

  const report = [];

  for (const id of HLC_DS_IDS) {
    const product = (await api.get(`products/${id}`)).data;
    const variations = await getVariations(api, id);
    const { productPatch, deleteIds, createVariations } = buildPatch(product, variations);
    report.push({ id, sku: product.sku, delete: deleteIds.length, create: createVariations.length });
    if (apply) {
      await api.put(`products/${id}`, productPatch);
      await api.post(`products/${id}/variations/batch`, {
        delete: deleteIds,
        create: createVariations,
      });
    }
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'hlc-ds-insert-count-report.json'),
    JSON.stringify(report, null, 2),
  );

  console.log(JSON.stringify({
    updatedProducts: report.length,
    deletedVariations: report.reduce((sum, item) => sum + item.delete, 0),
    createdVariations: report.reduce((sum, item) => sum + item.create, 0),
  }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data?.message || error.message || String(error));
  process.exit(1);
});
