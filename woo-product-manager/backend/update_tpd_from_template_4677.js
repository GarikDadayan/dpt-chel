const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const DRILL_CATEGORY_ID = 27;
const CATEGORY_ID = 48;
const FALLBACK_INSERT_PRICE = 1111;
const IMAGE_IDS = [4034, 4035, 4036];
const DEPTHS = ['3D', '5D', '8D'];

const ROWS = [
  ['TPD100B~109B', '10.0~10.9', '5.5', '3.5', '10.0~12.9', 'FTNB0209', 'TW06P', '0.4', [100, 105]],
  ['TPD110B~119B', '11.0~11.9', '5.8', '3.5', '10.0~12.9', 'FTNB0209', 'TW06P', '0.4', [110, 115]],
  ['TPD120B~129B', '12.0~12.9', '6.3', '3.5', '10.0~12.9', 'FTNB0209', 'TW06P', '0.4', [120, 125]],
  ['TPD130B~139B', '13.0~13.9', '6.5', '4.0', '13.0~14.9', 'FTNB02512', 'TW07S', '0.8', [130, 135]],
  ['TPD140B~149B', '14.0~14.9', '6.8', '4.0', '13.0~14.9', 'FTNB02512', 'TW07S', '0.8', [140, 145]],
  ['TPD150B~159B', '15.0~15.9', '7.0', '4.0', '15.0~17.9', 'FTNB02514', 'TW07S', '0.8', [150, 155]],
  ['TPD160B~169B', '16.0~16.9', '7.7', '5.5', '15.0~17.9', 'FTNB02514', 'TW07S', '0.8', [160, 165]],
  ['TPD170B~179B', '17.0~17.9', '7.9', '5.5', '15.0~17.9', 'FTNB02514', 'TW07S', '0.8', [170, 175]],
  ['TPD180B~189B', '18.0~18.9', '8.1', '6.0', '18.0~19.9', 'FTNB0316', 'TW09S', '1.2', [180, 185]],
  ['TPD190B~199B', '19.0~19.9', '8.3', '6.0', '18.0~19.9', 'FTNB0316', 'TW09S', '1.2', [190, 195]],
  ['TPD200B~209B', '20.0~20.9', '9.7', '6.5', '20.0~23.9', 'FTNB0319', 'TW09S', '1.2', [200, 205]],
  ['TPD210B~219B', '21.0~21.9', '9.4', '6.5', '20.0~23.9', 'FTNB0319', 'TW09S', '1.2', [210, 215]],
  ['TPD220B~229B', '22.0~22.9', '9.6', '7.0', '20.0~23.9', 'FTNB0319', 'TW09S', '1.2', [220, 225]],
  ['TPD230B~239B', '23.0~23.9', '9.8', '7.0', '20.0~23.9', 'FTNB0319', 'TW09S', '1.2', [230, 235]],
  ['TPD240B~249B', '24.0~24.9', '10.7', '7.5', '24.0~25.9', 'FTNB03522', 'TW15S', '3', [240, 245]],
  ['TPD250B~259B', '25.0~25.9', '10.9', '7.5', '24.0~25.9', 'FTNB03522', 'TW15S', '3', [250, 255]],
  ['TPD260B~269B', '26.0~26.9', '11.0', '8.5', '26.0~27.9', 'FTNB03524', 'TW15S', '3', [260]],
  ['TPD270B~279B', '27.0~27.9', '11.8', '8.5', '26.0~27.9', 'FTNB03524', 'TW15S', '3', [270]],
  ['TPD280B~289B', '28.0~28.9', '12.6', '9.5', '28.0~29.9', 'FTNB0426', 'TW15S', '3', [280]],
  ['TPD290B~299B', '29.0~29.9', '12.9', '9.5', '28.0~29.9', 'FTNB0426', 'TW15S', '3', [290]],
  ['TPD300B~309B', '30.0~30.9', '13.0', '10', '30.0~32.9', 'FTNB0528', 'TW20~100', '4', [300]],
  ['TPD310B~319B', '31.0~31.9', '13.3', '10', '30.0~32.9', 'FTNB0528', 'TW20~100', '4', [310]],
  ['TPD320B~329B', '32.0~32.9', '13.5', '10', '30.0~32.9', 'FTNB0528', 'TW20~100', '4', [320]],
];

function readEnv(filePath) {
  return Object.fromEntries(
    fs.readFileSync(filePath, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'))
      .map((line) => {
        const i = line.indexOf('=');
        return [line.slice(0, i), line.slice(i + 1)];
      }),
  );
}

function loadPrices() {
  const payload = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'chain-price-map.json'), 'utf8'));
  return payload.prices.reduce((acc, item) => {
    acc[item.sku] = item;
    return acc;
  }, {});
}

function bodyDisplayFromSku(sourceSku) {
  const [prefix, holderPart, depth] = sourceSku.split('-');
  const size = prefix.replace('TPDB', '');
  const holder = holderPart.replace('A', '');
  const depthNumber = depth.replace('D', '');
  return `TPDB ${size}-${holder}-${depthNumber}`;
}

function toRuNumber(value) {
  return String(value).replace(/\./g, ',');
}

function productName(sourceRows) {
  const bodies = [...new Set(sourceRows.map((row) => row.body_display.replace(/\s+\dD$/, '')))];
  const first = bodies[0];
  const last = bodies[bodies.length - 1];
  if (first === last) return `${first} Корпус сверла`;
  return `${first} / ${last} Корпус сверла`;
}

function insertDisplayFromDiameterRange(diameterD) {
  const [start, end] = String(diameterD).split('~').map((item) => item.trim());
  return `TPD${start}B~${end}B`;
}

function imageBlock() {
  return '<h2><img class="alignnone wp-image-4036 aligncenter" src="https://dpt-chel.ru/wp-content/uploads/2026/04/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-%D0%BE%D1%82-2026-04-23-01-57-30.png" alt="" width="309" height="114" /></h2>';
}

function buildDescription(name, insertLabel, diameterD, lengthL, thicknessT, drillDiameter, screw, wrench, torque, sourceRows) {
  const paramRows = sourceRows
    .map((row) => (
      '<tr>' +
      `<td><h5>${row.body_display.replace(/\s+\dD$/, '')}</h5></td>` +
      `<td style="text-align: center;"><h5>${row.depth}</h5></td>` +
      `<td style="text-align: center;"><h5>${drillDiameter}</h5></td>` +
      `<td style="text-align: center;"><h5>${row.holder}</h5></td>` +
      `<td style="text-align: center;"><h5>${row.price_rub}</h5></td>` +
      `<td style="text-align: center;"><h5>${lengthL}</h5></td>` +
      `<td style="text-align: center;"><h5>${thicknessT}</h5></td>` +
      `<td style="text-align: center;"><h5>${drillDiameter}</h5></td>` +
      `<td style="text-align: center;"><h5>${insertLabel}</h5></td>` +
      '</tr>'
    ))
    .join('');

  return (
    `<p>${name} со сменной пластиной креплением винтом сбоку.</p>` +
    `<p>В этой карточке собраны все подходящие корпуса TPDB диаметрами от ф${toRuNumber(diameterD.split('~')[0])} мм до ${toRuNumber(diameterD.split('~')[1])} мм по глубине сверления 3D, 5D, 8D.</p>` +
    '<ul class="product-advantages">' +
    '<li>Корпус сверла серии TPDB</li>' +
    '<li>В одной карточке собраны все подходящие корпуса TPDB</li>' +
    `<li>Подходящая пластина: ${insertLabel}</li>` +
    '<li>Подходит для станков с ЧПУ и серийной обработки</li>' +
    '</ul>' +
    '<div class="stock-info"><div class="stock-title">Под заказ</div><div class="stock-item">Срок поставки: 21-28 дней</div><div class="stock-item">Прямые поставки от производителя</div></div>' +
    '<h2>Характеристики</h2>' +
    '<table class="spec-table"><tbody>' +
    '<tr><td>Тип товара</td><td>Корпус сверла для сменной пластины</td></tr>' +
    `<tr><td>Подходящая пластина</td><td>${insertLabel}</td></tr>` +
    `<tr><td>D, диметр пластины</td><td>${toRuNumber(diameterD)}</td></tr>` +
    `<tr><td>L, длина режущей кромки</td><td>${toRuNumber(lengthL)}</td></tr>` +
    `<tr><td>t, толщина пластины</td><td>${toRuNumber(thicknessT)}</td></tr>` +
    `<tr><td>Диаметр сверла</td><td>${toRuNumber(drillDiameter)}</td></tr>` +
    `<tr><td>Винт</td><td>${screw}</td></tr>` +
    `<tr><td>Ключ</td><td>${wrench}</td></tr>` +
    `<tr><td>Момент</td><td>${torque}</td></tr>` +
    '</tbody></table>' +
    imageBlock() +
    '<h2>Параметры:</h2>' +
    '<table class="spec-table"><thead><tr>' +
    '<th><h5>Корпус сверла TPDB</h5></th>' +
    '<th><h5>Глубина сверления</h5></th>' +
    '<th><h5>Диаметр сверления, мм (D)</h5></th>' +
    '<th><h5>Диаметр хвостовика, мм (d1)</h5></th>' +
    '<th><h5>Цена корпуса, руб</h5></th>' +
    '<th><h5>L</h5></th>' +
    '<th><h5>t</h5></th>' +
    '<th><h5>Диаметр сверления</h5></th>' +
    '<th><h5>Пластина</h5></th>' +
    '</tr></thead><tbody>' +
    paramRows +
    '</tbody></table>'
  );
}

async function getProductBySku(api, sku) {
  const response = await api.get('products', { sku, per_page: 20 });
  return response.data.find((item) => item.sku === sku);
}

async function getVariations(api, productId) {
  const response = await api.get(`products/${productId}/variations`, { per_page: 100, orderby: 'id', order: 'asc' });
  return response.data;
}

async function replaceVariations(api, productId, desiredVariations) {
  const current = await getVariations(api, productId);
  for (const variation of current) {
    await api.delete(`products/${productId}/variations/${variation.id}`, { force: true });
  }
  for (const variation of desiredVariations) {
    await api.post(`products/${productId}/variations`, variation);
  }
}

async function main() {
  const apply = process.argv.includes('--apply');
  const skuArg = process.argv.find((arg) => arg.startsWith('--sku='));
  const onlySku = skuArg ? skuArg.split('=')[1] : '';
  const env = readEnv(path.join(__dirname, '.env'));
  const api = new WooCommerceRestApi({
    url: env.WOO_URL,
    consumerKey: env.WOO_CONSUMER_KEY,
    consumerSecret: env.WOO_CONSUMER_SECRET,
    version: env.WOO_VERSION || 'wc/v3',
  });
  const prices = loadPrices();
  const report = [];

  for (const [sku, diameterD, lengthL, thicknessT, drillDiameter, screw, wrench, torque, sourceSizes] of ROWS) {
    if (onlySku && sku !== onlySku) continue;
    let product = await getProductBySku(api, sku);

    const sourceRows = [];
    for (const depth of DEPTHS) {
      for (const sourceSize of sourceSizes) {
        const holder = sourceSize < 150 ? '16' : sourceSize < 180 ? '20' : sourceSize < 240 ? '25' : '32';
        const holderA = `${holder}A`;
        const sourceSku = `TPDB${sourceSize}-${holderA}-${depth}`;
        const price = prices[sourceSku];
        if (!price) continue;
        sourceRows.push({
          depth,
          source_sku: sourceSku,
          body_display: bodyDisplayFromSku(sourceSku),
          holder,
          price_rub: String(price?.price_rub || ''),
          price_cny: String(price?.price_cny || ''),
        });
      }
    }

    if (!product && apply) {
      const createResponse = await api.post('products', {
        name: sku,
        sku,
        type: 'variable',
        status: 'publish',
        catalog_visibility: 'visible',
        categories: [{ id: DRILL_CATEGORY_ID }, { id: CATEGORY_ID }],
        images: IMAGE_IDS.map((id) => ({ id })),
      });
      product = createResponse.data;
    }
    if (!product) {
      report.push({ sku, action: 'missing', variations: sourceRows.length * 2 });
      continue;
    }

    const templateVariations = await getVariations(api, product.id);
    const seenLabels = new Set();
    const betterRows = templateVariations
      .map((variation) => {
        const label = variation.attributes.find((item) => item.name === 'Вариация')?.option || '';
        const matchBody = label.match(/(TPDB\s+\d+-\d+-\d+)/);
        const bodyDisplay = matchBody ? matchBody[1] : label.replace(/\s+\dD$/, '');
        const depth = label.match(/(3D|5D|8D)/)?.[1] || '';
        return {
          label,
          body_display: bodyDisplay,
          depth,
          price_rub: variation.meta_data.find((item) => item.key === 'body_price')?.value || variation.regular_price,
          price_cny: variation.meta_data.find((item) => item.key === '_price_cny')?.value || '',
        };
      })
      .filter((item) => {
        if (!item.label || seenLabels.has(item.label)) return false;
        seenLabels.add(item.label);
        return true;
      });

    const rowsForBuild = product.id === 4677 && betterRows.length
      ? betterRows
      : sourceRows.map((row) => ({
          label: `${row.body_display} ${row.depth}`,
          body_display: row.body_display,
          depth: row.depth,
          price_rub: row.price_rub,
          price_cny: row.price_cny,
        }));
    const name = product.id === 4677 ? product.name : productName(rowsForBuild);
    const insertDisplay = product.id === 4677 ? 'TPD32.0B~32.9B' : insertDisplayFromDiameterRange(diameterD);

    const desiredVariations = [];
    for (const variation of rowsForBuild) {
      const basePrice = Number(variation.price_rub || 0);
      const baseSku = `${sku}-${variation.body_display.replace(/\s+/g, '').replace('TPDB', 'TPDB-')}-${variation.depth}`;
      desiredVariations.push({
        regular_price: String(basePrice),
        sku: baseSku,
        attributes: [
          { name: 'Вариация', option: variation.label },
          { name: 'Пластина', option: 'Без пластины' },
        ],
        description: `<p>Артикул: ${toRuNumber(sku)}; Тип: корпус сверла; Вариация: ${variation.label}; Подходящая пластина: ${insertDisplay}; D: ${toRuNumber(diameterD)}; L: ${toRuNumber(lengthL)}; t: ${toRuNumber(thicknessT)}; Диаметр сверла: ${toRuNumber(drillDiameter)}; Винт: ${screw}; Ключ: ${wrench}; Момент: ${torque}; Корпус TPDB: ${variation.body_display.replace(/\s+\dD$/, '').replace(/\s/g, '')}; Пластина: без пластины.</p>`,
        meta_data: [
          { key: 'cat_no', value: sku },
          { key: 'variation_label', value: variation.label },
          { key: 'drilling_depth', value: variation.depth },
          { key: 'diameter_d', value: diameterD },
          { key: 'length_l', value: lengthL },
          { key: 'thickness_t', value: thicknessT },
          { key: 'drill_diameter', value: drillDiameter },
          { key: 'screw', value: screw },
          { key: 'wrench', value: wrench },
          { key: 'torque', value: torque },
          { key: '_price_cny', value: variation.price_cny },
          { key: 'body_price', value: String(basePrice) },
          { key: 'insert_price', value: String(FALLBACK_INSERT_PRICE) },
          { key: 'insert_qty', value: '0' },
        ],
      });
      desiredVariations.push({
        regular_price: String(basePrice + FALLBACK_INSERT_PRICE),
        sku: `${baseSku}-PLATE`,
        attributes: [
          { name: 'Вариация', option: variation.label },
          { name: 'Пластина', option: `1 шт - ${insertDisplay}` },
        ],
        description: `<p>Артикул: ${toRuNumber(sku)}; Тип: корпус сверла; Вариация: ${variation.label}; Подходящая пластина: ${insertDisplay}; D: ${toRuNumber(diameterD)}; L: ${toRuNumber(lengthL)}; t: ${toRuNumber(thicknessT)}; Диаметр сверла: ${toRuNumber(drillDiameter)}; Винт: ${screw}; Ключ: ${wrench}; Момент: ${torque}; Корпус TPDB: ${variation.body_display.replace(/\s+\dD$/, '').replace(/\s/g, '')}; Пластина: ${insertDisplay}; Количество пластин: 1 шт; Цена пластины: ${FALLBACK_INSERT_PRICE} руб.</p>`,
        meta_data: [
          { key: 'cat_no', value: sku },
          { key: 'variation_label', value: variation.label },
          { key: 'drilling_depth', value: variation.depth },
          { key: 'diameter_d', value: diameterD },
          { key: 'length_l', value: lengthL },
          { key: 'thickness_t', value: thicknessT },
          { key: 'drill_diameter', value: drillDiameter },
          { key: 'screw', value: screw },
          { key: 'wrench', value: wrench },
          { key: 'torque', value: torque },
          { key: '_price_cny', value: variation.price_cny },
          { key: 'body_price', value: String(basePrice) },
          { key: 'insert_price', value: String(FALLBACK_INSERT_PRICE) },
          { key: 'insert_qty', value: '1' },
        ],
      });
    }

    const patch = {
      name,
      description: buildDescription(
        name,
        insertDisplay,
        diameterD,
        lengthL,
        thicknessT,
        drillDiameter,
        screw,
        wrench,
        torque,
        rowsForBuild.map((row) => ({
          body_display: row.body_display,
          depth: row.depth,
          holder: row.body_display.match(/-(\d+)-/)?.[1] || '',
          price_rub: row.price_rub || '',
        })),
      ),
      short_description: `<p>${name} со сменной пластиной креплением винтом сбоку.</p><p>Подходящие пластины ${insertDisplay.replace(/\./g, ',')}, внутри собраны все подходящие корпуса TPDB.</p>`,
      categories: [{ id: DRILL_CATEGORY_ID }, { id: CATEGORY_ID }],
      images: IMAGE_IDS.map((id) => ({ id })),
      attributes: [
        {
          name: 'Вариация',
          visible: true,
          variation: true,
          options: rowsForBuild.map((row) => row.label),
        },
        {
          name: 'Пластина',
          visible: true,
          variation: true,
          options: ['Без пластины', `1 шт - ${insertDisplay}`],
        },
      ],
    };

    report.push({ id: product.id, sku, name, variations: desiredVariations.length });
    if (apply) {
      await api.put(`products/${product.id}`, patch);
      await replaceVariations(api, product.id, desiredVariations);
    }
  }

  fs.writeFileSync(path.join(__dirname, '..', '..', 'tpd-template-sync-report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ apply, items: report.length }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data?.message || error.message || String(error));
  process.exit(1);
});
