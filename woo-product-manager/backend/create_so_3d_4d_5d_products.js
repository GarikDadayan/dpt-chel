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

function formatNumber(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function formatDimension(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function range(start, end, step = 0.5) {
  const values = [];
  for (let value = start; value <= end + 0.0001; value += step) values.push(Number(value.toFixed(1)));
  return values;
}

function l1ForDiameter(diameter) {
  if (diameter <= 16) return 50;
  if (diameter <= 25) return 56;
  if (diameter <= 41) return 60;
  return 70;
}

function shankValueForDiameter(diameter) {
  if (diameter <= 16) return 20;
  if (diameter <= 24.5) return 25;
  if (diameter <= 41) return 32;
  return 40;
}

function shankCodeForDiameter(diameter) {
  if (diameter <= 16) return 20;
  if (diameter <= 24.5) return 25;
  return 32;
}

const GROUPS = [
  { start: 12, end: 14, suffix: '04', plate: 'SOMT040204', screw: 'M1.8', wrench: 'T6' },
  { start: 14.5, end: 16, suffix: '05', plate: 'SOMT050204', screw: 'M2.0', wrench: 'T6' },
  { start: 16.5, end: 19, suffix: '06', plate: 'SOMT060204', screw: 'M2.2', wrench: 'T7' },
  { start: 19.5, end: 22, suffix: '07', plate: 'SOMT070306', screw: 'M2.2', wrench: 'T7' },
  { start: 22.5, end: 26, suffix: '08', plate: 'SOMT08T306', screw: 'M2.5', wrench: 'T7' },
  { start: 26.5, end: 31, suffix: '09', plate: 'SOMT09T308', screw: 'M3.5', wrench: 'T10' },
  { start: 32, end: 37, step: 1, suffix: '11', plate: 'SOMT11T308', screw: 'M3.5', wrench: 'T10' },
  { start: 38, end: 42, step: 1, suffix: '13', plate: 'SOMT130408', screw: 'M4.0', wrench: 'T15' },
  { start: 43, end: 50, step: 1, suffix: '15', plate: 'SOMT150510', screw: 'M5.0', wrench: 'T20' },
];

const LENGTHS = {
  '3D': [
    [12, 106], [12.5, 109], [13, 109], [13.5, 110], [14, 110], [14.5, 114], [15, 114], [15.5, 118], [16, 118],
    [16.5, 127], [17, 127], [17.5, 131], [18, 131], [18.5, 134], [19, 134], [19.5, 139], [20, 139], [20.5, 142], [21, 142], [21.5, 145], [22, 145],
    [22.5, 147], [23, 147], [23.5, 150], [24, 150], [24.5, 153], [25, 153], [25.5, 159], [26, 159], [26.5, 164], [27, 164], [27.5, 167], [28, 167],
    [28.5, 170], [29, 170], [29.5, 173], [30, 173], [30.5, 176], [31, 176], [32, 179], [33, 182], [34, 185], [35, 188], [36, 191], [37, 199],
    [38, 202], [39, 205], [40, 208], [41, 211], [42, 224], [43, 227], [44, 237], [45, 240], [46, 243], [47, 246], [48, 249], [49, 252], [50, 255],
  ],
  '4D': [
    [12, 118], [12.5, 122], [13, 122], [13.5, 124], [14, 124], [14.5, 129], [15, 129], [15.5, 134], [16, 134],
    [16.5, 144], [17, 144], [17.5, 149], [18, 149], [18.5, 153], [19, 153], [19.5, 159], [20, 159], [20.5, 163], [21, 163], [21.5, 167], [22, 167],
    [22.5, 170], [23, 170], [23.5, 174], [24, 174], [24.5, 178], [25, 178], [25.5, 185], [26, 185], [26.5, 191], [27, 191], [27.5, 195], [28, 195],
    [28.5, 199], [29, 199], [29.5, 203], [30, 203], [30.5, 207], [31, 207], [32, 211], [33, 215], [34, 219], [35, 223], [36, 227], [37, 236],
    [38, 240], [39, 244], [40, 248], [41, 252], [42, 266], [43, 270], [44, 281], [45, 285], [46, 289], [47, 293], [48, 297], [49, 301], [50, 305],
  ],
  '5D': [
    [12, 130], [12.5, 135], [13, 135], [13.5, 138], [14, 138], [14.5, 144], [15, 144], [15.5, 150], [16, 150],
    [16.5, 161], [17, 161], [17.5, 167], [18, 167], [18.5, 172], [19, 172], [19.5, 179], [20, 179], [20.5, 184], [21, 184], [21.5, 189], [22, 189],
    [22.5, 193], [23, 193], [23.5, 198], [24, 198], [24.5, 203], [25, 203], [25.5, 211], [26, 211], [26.5, 218], [27, 218], [27.5, 223], [28, 223],
    [28.5, 228], [29, 228], [29.5, 233], [30, 233], [30.5, 238], [31, 238], [32, 243], [33, 248], [34, 253], [35, 258], [36, 263], [37, 273],
    [38, 278], [39, 283], [40, 288], [41, 293], [42, 308], [43, 313], [44, 325], [45, 330], [46, 335], [47, 340], [48, 345], [49, 350], [50, 355],
  ],
};

function lengthMap(depth) {
  return new Map(LENGTHS[depth].map(([diameter, length]) => [diameter, length]));
}

function buildRows(group, depth) {
  const depthNumber = Number(depth[0]);
  const lengths = lengthMap(depth);

  return range(group.start, group.end, group.step || 0.5).map((diameter) => {
    const length = lengths.get(diameter);
    if (!length) throw new Error(`No length for ${depth} ${diameter}`);
    const l1 = l1ForDiameter(diameter);
    const l2 = Number((length - l1).toFixed(1));
    const l3 = Number((diameter * depthNumber).toFixed(1));
    const shankCode = shankCodeForDiameter(diameter);
    const shankValue = shankValueForDiameter(diameter);
    const article = `SO${formatNumber(diameter)}-${depth}-C${shankCode}-${group.suffix}`;
    return [article, formatDimension(diameter), formatDimension(length), formatDimension(l1), formatDimension(l2), formatDimension(l3), formatDimension(shankValue)];
  });
}

function productName(group, depth) {
  const code = `SO${formatNumber(group.start)}-${formatNumber(group.end)}-${depth}-C${shankCodeForDiameter(group.end)}-SOMT${group.suffix}`;
  return `${code} — Корпуса сверл со сменными пластинами`;
}

function productSku(group, depth) {
  const start = formatNumber(group.start).replace('.', '');
  const end = formatNumber(group.end).replace('.', '');
  return `SO${start}-${end}-${depth}-SOMT${group.suffix}`;
}

function buildProduct(group, depth) {
  const rows = buildRows(group, depth);
  const plateOption = `${group.plate} - 1 шт`;
  const variations = [];
  for (const row of rows) {
    variations.push({ series: row[0], depth, plate: 'Без пластины' });
    variations.push({ series: row[0], depth, plate: plateOption });
  }
  const name = productName(group, depth);

  return {
    name,
    sku: productSku(group, depth),
    type: 'variable',
    status: 'publish',
    catalog_visibility: 'visible',
    categories: [{ id: INSERT_DRILL_BODY_ID }, { id: DRILLS_ID }],
    images: [],
    short_description: `<p>${name} — корпусные сверла серии SO ${depth} со сменной пластиной ${group.plate}.</p>`,
    description:
      `<p>${name} — корпусные сверла серии SO ${depth} со сменной пластиной ${group.plate}.</p>` +
      stockBlock() +
      '<h2>Характеристики</h2>' +
      specTable([
        ['Тип товара', 'Корпус сверла со сменными пластинами'],
        ['Серия', 'SO'],
        ['Глубина сверления', depth],
        ['Пластина', group.plate],
        ['Винт', group.screw],
        ['Ключ', group.wrench],
      ]) +
      '<h2>Параметры</h2>' +
      parametersTable(
        ['Корпус', 'D', 'L', 'L1', 'L2', 'L3', 'Хвостовик d', 'Пластина', 'Винт', 'Ключ'],
        rows.map((row) => [...row, group.plate, group.screw, group.wrench]),
      ),
    attributes: [
      { name: 'Серия', visible: true, variation: true, options: rows.map((row) => row[0]) },
      { name: 'Глубина сверления', visible: true, variation: true, options: [depth] },
      { name: 'Пластина', visible: true, variation: true, options: ['Без пластины', plateOption] },
    ],
    _variations: variations,
  };
}

async function findProductByName(api, name) {
  const response = await api.get('products', { search: name, status: 'any', per_page: 100 });
  return response.data.find((product) => product.name === name) || null;
}

async function findProductBySku(api, sku) {
  const response = await api.get('products', { sku, status: 'any', per_page: 100 });
  return response.data.find((product) => product.sku === sku) || null;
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

async function upsertProduct(api, payload) {
  const existing = (await findProductBySku(api, payload.sku)) || (await findProductByName(api, payload.name));
  const product = existing
    ? (await api.put(`products/${existing.id}`, payload)).data
    : (await api.post('products', payload)).data;
  return { product, action: existing ? 'updated' : 'created' };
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

  const payloads = ['3D', '4D', '5D'].flatMap((depth) => GROUPS.map((group) => buildProduct(group, depth)));
  const report = [];

  for (const payload of payloads) {
    if (!apply) {
      report.push({ action: 'would-upsert', name: payload.name, sku: payload.sku, variations: payload._variations.length });
      continue;
    }

    const { product, action } = await upsertProduct(api, payload);
    await syncVariations(api, product.id, payload._variations);
    report.push({ action, id: product.id, name: product.name, variations: payload._variations.length });
  }

  const result = { apply, totalProducts: payloads.length, report };
  fs.writeFileSync(path.join(__dirname, '..', '..', 'so-3d-4d-5d-products-report.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
