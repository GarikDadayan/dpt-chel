const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const TE_IDS = [4180, 4188];
const HLD_VARIABLE_IDS = [4118, 4122, 4126, 4332, 4336, 4340, 4344, 4348, 4352, 4356, 4360, 4364, 4368];
const HLD_SIMPLE_IDS = [4372, 4373, 4374, 4375, 4376, 4377, 4378, 4379, 4380, 4381, 4382, 4383, 4384, 4385, 4386, 4387, 4388, 4389, 4390, 4391, 4392, 4393, 4394, 4395, 4396, 4397];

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

function getAttr(source, name) {
  return (source.attributes || []).find((item) => item.name === name);
}

function getAttrOption(source, name) {
  return getAttr(source, name)?.option ?? '';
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

function buildTePatch(product, variations) {
  const inner = getAttr(product, 'Внутренняя пластина')?.options?.[0] || '—';
  const outer = getAttr(product, 'Наружная пластина')?.options?.[0] || '—';
  const normalized = variations.map((variation) => ({
    id: variation.id,
    sku: variation.sku,
    diameter: getAttrOption(variation, 'Диаметр D'),
    description: variation.description,
  }));

  const rows = normalized
    .map((row) => {
      const m = row.description.match(/L:\s*([^;]+);\s*L1:\s*([^;]+);\s*L2:\s*([^;]+);\s*Хвостовик:\s*([^;]+)/i);
      const L = m?.[1] || '';
      const L1 = m?.[2] || '';
      const L2 = m?.[3] || '';
      const shank = m?.[4] || '';
      return `<tr><td>${row.sku}</td><td>${row.diameter}</td><td>${L}</td><td>${L1}</td><td>${L2}</td><td>${shank}</td></tr>`;
    })
    .join('');

  const baseName = `${product.sku} Корпус сверла`;
  const desc =
    `<p>${baseName} — корпус сверла серии TE Dx2. В этой карточке собраны размеры корпуса с одинаковыми внутренней и наружной пластинами.</p>` +
    '<ul class="product-advantages">' +
    '<li>Корпус сверла для сменных пластин</li>' +
    `<li>Внутренняя пластина: ${inner}</li>` +
    `<li>Наружная пластина: ${outer}</li>` +
    '<li>Подходит для станков с ЧПУ и серийной обработки</li>' +
    '</ul>' +
    '<div class="stock-info"><div class="stock-title">Под заказ</div>' +
    '<div class="stock-item">Срок поставки: 21-28 дней</div>' +
    '<div class="stock-item">Прямые поставки от производителя</div></div>' +
    '<h2>Характеристики</h2>' +
    '<table class="spec-table"><tbody>' +
    '<tr><td>Тип товара</td><td>Корпус сверла для сменных пластин</td></tr>' +
    '<tr><td>Серия</td><td>TE Dx2</td></tr>' +
    `<tr><td>Внутренняя пластина</td><td>${inner}</td></tr>` +
    `<tr><td>Наружная пластина</td><td>${outer}</td></tr>` +
    '</tbody></table>' +
    '<h2>Размеры и варианты</h2>' +
    '<table class="spec-table"><thead><tr><th>Артикул</th><th>Диаметр D</th><th>L</th><th>L1</th><th>L2</th><th>Хвостовик</th></tr></thead><tbody>' +
    rows +
    '</tbody></table>';

  const productPatch = {
    name: baseName,
    short_description: `<p>${baseName} — выбор размера корпуса по диаметру D.</p>`,
    description: desc,
    attributes: [
      {
        name: 'Диаметр D',
        visible: true,
        variation: true,
        options: normalized.map((row) => row.diameter),
      },
    ],
  };

  const variationPatches = variations.map((variation) => {
    const diameter = getAttrOption(variation, 'Диаметр D');
    const L = variation.description.match(/L:\s*([^;]+)/i)?.[1] || '';
    const L1 = variation.description.match(/L1:\s*([^;]+)/i)?.[1] || '';
    const L2 = variation.description.match(/L2:\s*([^;]+)/i)?.[1] || '';
    const shank = variation.description.match(/Хвостовик:\s*([^;]+)/i)?.[1] || '';
    const screw = variation.description.match(/Screw:\s*([^;]+)/i)?.[1] || variation.description.match(/Винт:\s*([^;]+)/i)?.[1] || '';
    const wrench = variation.description.match(/Wrench:\s*([^;]+)/i)?.[1] || variation.description.match(/Ключ:\s*([^;]+)/i)?.[1] || '';

    return {
      id: variation.id,
      attributes: [{ name: 'Диаметр D', option: diameter }],
      description:
        `<p>Артикул: ${variation.sku}; Тип: корпус сверла; Диаметр: ${diameter}; L: ${L}; L1: ${L1}; L2: ${L2}; ` +
        `Хвостовик: ${shank}; Внутренняя пластина: ${inner}; Наружная пластина: ${outer}; Винт: ${screw}; Ключ: ${wrench}</p>`,
    };
  });

  return { productPatch, variationPatches };
}

function buildHldVariablePatch(product, variations) {
  const inserts = getAttr(product, 'Пластина')?.options || [];
  const compatible = inserts.join(', ');
  const depthGroups = new Map();

  for (const variation of variations) {
    const depth = getAttrOption(variation, 'Глубина сверления');
    if (!depthGroups.has(depth)) depthGroups.set(depth, []);
    depthGroups.get(depth).push(variation);
  }

  const orderedDepths = Array.from(depthGroups.keys()).sort((a, b) => {
    const na = parseFloat(a.replace(',', '.'));
    const nb = parseFloat(b.replace(',', '.'));
    return na - nb;
  });

  const productPatch = {
    name: `${product.sku} Корпус корончатого сверла`,
    short_description: `<p>${product.sku} Корпус корончатого сверла — выбор варианта по глубине сверления.</p>`,
    description: (product.description || '')
      .replace(/корпусное сверло HLD со сменной корончатой пластиной/gi, 'корпус корончатого сверла HLD со сменной пластиной')
      .replace(/<td>Тип товара<\/td>\s*<td>[^<]+<\/td>/i, '<td>Тип товара</td><td>Корпус корончатого сверла</td>')
      .replace(/<td>Совместимые пластины<\/td>\s*<td>[^<]+<\/td>/i, `<td>Совместимые пластины</td><td>${compatible}</td>`),
    attributes: [
      {
        name: 'Глубина сверления',
        visible: true,
        variation: true,
        options: orderedDepths,
      },
    ],
  };

  const deleteIds = variations.map((variation) => variation.id);
  const createVariations = orderedDepths.map((depth) => {
    const source = depthGroups.get(depth)[0];
    const baseSku = (source.sku || '').replace(/-HLD\d+$/, '');
    const price = source.regular_price || source.price || '1680';
    const shank = source.description.match(/Хвостовик:\s*([^;]+)/i)?.[1] || '';
    const iface = source.description.match(/Исполнение:\s*([^;]+)/i)?.[1] || '';

    return {
      regular_price: price,
      sku: baseSku,
      attributes: [{ name: 'Глубина сверления', option: depth }],
      description:
        `<p>Артикул: ${baseSku}; Тип: корпус корончатого сверла; Глубина сверления: ${depth}; ` +
        `Хвостовик: ${shank}; Исполнение: ${iface}; Совместимые пластины: ${compatible}</p>`,
    };
  });

  return { productPatch, deleteIds, createVariations };
}

function buildHldSimplePatch(product) {
  const attrs = product.attributes || [];
  const inserts = getAttr(product, 'Пластина')?.options || [];
  const compatible = inserts.join(', ');
  return {
    name: `${product.sku} Корпус корончатого сверла`,
    short_description: `<p>${product.sku} Корпус корончатого сверла — подходящие пластины: ${compatible}.</p>`,
    description: (product.description || '')
      .replace(/<td>Тип товара<\/td>\s*<td>[^<]+<\/td>/i, '<td>Тип товара</td><td>Корпус корончатого сверла</td>')
      .replace(/<td>Совместимые пластины<\/td>\s*<td>[^<]+<\/td>/i, `<td>Совместимые пластины</td><td>${compatible}</td>`),
    attributes: attrs.filter((attr) => attr.name !== 'Пластина'),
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

  for (const id of TE_IDS) {
    const product = (await api.get(`products/${id}`)).data;
    const variations = await getVariations(api, id);
    const { productPatch, variationPatches } = buildTePatch(product, variations);
    report.push({ id, sku: product.sku, type: 'te', variations: variationPatches.length });
    if (apply) {
      await api.put(`products/${id}`, productPatch);
      await api.post(`products/${id}/variations/batch`, { update: variationPatches });
    }
  }

  for (const id of HLD_VARIABLE_IDS) {
    const product = (await api.get(`products/${id}`)).data;
    const variations = await getVariations(api, id);
    const { productPatch, deleteIds, createVariations } = buildHldVariablePatch(product, variations);
    report.push({ id, sku: product.sku, type: 'hld-variable', delete: deleteIds.length, create: createVariations.length });
    if (apply) {
      await api.put(`products/${id}`, productPatch);
      await api.post(`products/${id}/variations/batch`, {
        delete: deleteIds,
        create: createVariations,
      });
    }
  }

  for (const id of HLD_SIMPLE_IDS) {
    const product = (await api.get(`products/${id}`)).data;
    const productPatch = buildHldSimplePatch(product);
    report.push({ id, sku: product.sku, type: 'hld-simple' });
    if (apply) {
      await api.put(`products/${id}`, productPatch);
    }
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'te-hld-product-logic-update-report.json'),
    JSON.stringify(report, null, 2),
  );

  console.log(JSON.stringify({
    updatedProducts: report.length,
    deletedVariations: report.reduce((sum, item) => sum + (item.delete || 0), 0),
    createdVariations: report.reduce((sum, item) => sum + (item.create || 0), 0),
  }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data?.message || error.message || String(error));
  process.exit(1);
});
