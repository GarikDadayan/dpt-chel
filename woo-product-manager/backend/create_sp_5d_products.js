const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const DRILLS_ID = 27;
const INSERT_DRILL_BODY_ID = 44;
const TEMPLATE_IMAGE_PRODUCT_ID = 8340;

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

function decimalRange(start, end, step = 0.5) {
  const values = [];
  for (let value = start; value <= end + 0.0001; value += step) {
    values.push(Number(value.toFixed(1)));
  }
  return values;
}

function formatNumber(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function buildRows(start, end, shank) {
  return decimalRange(start, end).map((diameter) => ({
    series: `SP${formatNumber(diameter)}-05D-C${shank}`,
    diameter: formatNumber(diameter),
    shank: String(shank),
  }));
}

function buildProduct({ name, sku, rows, plate, screw, wrench, images }) {
  const plateOption = `${plate} - 1 шт`;
  const variations = [];
  for (const row of rows) {
    variations.push({ series: row.series, depth: '5D', plate: 'Без пластины' });
    variations.push({ series: row.series, depth: '5D', plate: plateOption });
  }

  return {
    name,
    sku,
    type: 'variable',
    status: 'publish',
    catalog_visibility: 'visible',
    categories: [{ id: INSERT_DRILL_BODY_ID }, { id: DRILLS_ID }],
    images,
    short_description: `<p>${name} — корпусные сверла серии SP 5D со сменной пластиной ${plate}.</p>`,
    description:
      `<p>${name} — корпусные сверла серии SP 5D со сменной пластиной ${plate}.</p>` +
      stockBlock() +
      '<h2>Характеристики</h2>' +
      specTable([
        ['Тип товара', 'Корпус сверла со сменными пластинами'],
        ['Серия', 'SP'],
        ['Глубина сверления', '5D'],
        ['Пластина', plate],
        ['Винт', screw],
        ['Ключ', wrench],
      ]) +
      '<h2>Параметры</h2>' +
      parametersTable(
        ['Корпус', 'Диаметр', 'Глубина', 'Хвостовик', 'Пластина', 'Винт', 'Ключ'],
        rows.map((row) => [row.series, row.diameter, '5D', row.shank, plate, screw, wrench]),
      ),
    attributes: [
      { name: 'Серия', visible: true, variation: true, options: rows.map((row) => row.series) },
      { name: 'Глубина сверления', visible: true, variation: true, options: ['5D'] },
      { name: 'Пластина', visible: true, variation: true, options: ['Без пластины', plateOption] },
    ],
    _variations: variations,
  };
}

function buildProducts(images) {
  return [
    buildProduct({
      name: 'SP15.0-16.5-5D-C25-SP05 — Корпуса сверл со сменными пластинами',
      sku: 'SP150-165-5D-C25-SP05',
      rows: buildRows(15.0, 16.5, 25),
      plate: 'SPMG050204',
      screw: 'M2.2x5-D27',
      wrench: 'T7',
      images,
    }),
    buildProduct({
      name: 'SP17.0-22.5-5D-C25-SP06 — Корпуса сверл со сменными пластинами',
      sku: 'SP170-225-5D-C25-SP06',
      rows: buildRows(17.0, 22.5, 25),
      plate: 'SPMG060204',
      screw: 'M2.2x5.5',
      wrench: 'T7',
      images,
    }),
    buildProduct({
      name: 'SP23.0-27.5-5D-SP07 — Корпуса сверл со сменными пластинами',
      sku: 'SP230-275-5D-SP07',
      rows: [...buildRows(23.0, 24.5, 25), ...buildRows(25.0, 27.5, 32)],
      plate: 'SPMG07T308',
      screw: 'M2.5x8',
      wrench: 'T8',
      images,
    }),
    buildProduct({
      name: 'SP28.0-33.5-5D-C32-SP09 — Корпуса сверл со сменными пластинами',
      sku: 'SP280-335-5D-C32-SP09',
      rows: buildRows(28.0, 33.5, 32),
      plate: 'SPMG090408',
      screw: 'M3.5x9',
      wrench: 'T15',
      images,
    }),
    buildProduct({
      name: 'SP34.0-41.0-5D-C32-SP11 — Корпуса сверл со сменными пластинами',
      sku: 'SP340-410-5D-C32-SP11',
      rows: buildRows(34.0, 41.0, 32),
      plate: 'SPMG110408',
      screw: 'M4.0x10',
      wrench: 'T15',
      images,
    }),
    buildProduct({
      name: 'SP42.0-50.0-5D-C40-SP14 — Корпуса сверл со сменными пластинами',
      sku: 'SP420-500-5D-C40-SP14',
      rows: buildRows(42.0, 50.0, 40),
      plate: 'SPMG140512',
      screw: 'M5.0x11',
      wrench: 'T20',
      images,
    }),
  ];
}

async function syncVariations(api, productId, variations) {
  await clearVariations(api, productId);
  for (const variation of variations) {
    await api.post(`products/${productId}/variations`, {
      regular_price: '',
      attributes: [
        { name: 'Серия', option: variation.series },
        { name: 'Глубина сверления', option: variation.depth },
        { name: 'Пластина', option: variation.plate },
      ],
    });
  }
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

  const template = (await api.get(`products/${TEMPLATE_IMAGE_PRODUCT_ID}`)).data;
  const images = template.images.map((image) => ({ id: image.id }));
  if (images.length === 0) {
    throw new Error(`Template product ${TEMPLATE_IMAGE_PRODUCT_ID} has no images`);
  }

  const report = [];
  for (const payload of buildProducts(images)) {
    if (!apply) {
      report.push({ action: 'would-upsert', name: payload.name, variations: payload._variations.length, images: images.length });
      continue;
    }
    const { product, action } = await upsertVariableProduct(api, payload);
    await syncVariations(api, product.id, payload._variations);
    report.push({ action, id: product.id, name: product.name, variations: payload._variations.length, images: images.length });
  }

  const reportPath = path.join(__dirname, '..', '..', 'sp-5d-products-report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ apply, templateId: TEMPLATE_IMAGE_PRODUCT_ID, report }, null, 2));
  console.log(JSON.stringify({ apply, templateId: TEMPLATE_IMAGE_PRODUCT_ID, report }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
