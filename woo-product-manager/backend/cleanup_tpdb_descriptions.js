const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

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

async function getAll(api, endpoint, params = {}) {
  const items = [];
  for (let page = 1; ; page += 1) {
    const response = await api.get(endpoint, { per_page: 100, page, ...params });
    items.push(...response.data);
    if (response.data.length < 100) break;
  }
  return items;
}

function isTpdbProduct(product) {
  const text = `${product.sku || ''} ${product.name || ''} ${product.description || ''}`.toUpperCase();
  if (!text.includes('TPDB')) return false;
  if ((product.sku || '').toUpperCase().includes('TPD-PLATES')) return false;
  return true;
}

function hasBadText(html) {
  return /Цена|price_rub|Цена корпуса|Цена,|D,\s*диметр|D,\s*диаметр пластины|t,\s*толщина|<th[^>]*>\s*<h5>\s*Цена/i.test(html || '');
}

function removeColumnByHeader(html, headerPatterns) {
  let output = html;

  output = output.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (table) => {
    const headerMatch = table.match(/<thead\b[^>]*>[\s\S]*?<\/thead>/i);
    const bodyMatch = table.match(/<tbody\b[^>]*>[\s\S]*?<\/tbody>/i);
    if (!headerMatch || !bodyMatch) return table;

    const headerCells = [...headerMatch[0].matchAll(/<th\b[^>]*>[\s\S]*?<\/th>/gi)].map((match) => match[0]);
    if (!headerCells.length) return table;

    const removeIndexes = headerCells
      .map((cell, index) => ({ cell: cell.replace(/<[^>]+>/g, '').trim(), index }))
      .filter(({ cell }) => headerPatterns.some((pattern) => pattern.test(cell)))
      .map(({ index }) => index);

    if (!removeIndexes.length) return table;

    const cleanedHeader = headerMatch[0].replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi, (row) => {
      const cells = row.match(/<th\b[^>]*>[\s\S]*?<\/th>/gi) || [];
      if (!cells.length) return row;
      let i = 0;
      return row.replace(/<th\b[^>]*>[\s\S]*?<\/th>/gi, (cell) => (removeIndexes.includes(i++) ? '' : cell));
    });

    const cleanedBody = bodyMatch[0].replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi, (row) => {
      const cells = row.match(/<td\b[^>]*>[\s\S]*?<\/td>/gi) || [];
      if (!cells.length) return row;
      let i = 0;
      return row.replace(/<td\b[^>]*>[\s\S]*?<\/td>/gi, (cell) => (removeIndexes.includes(i++) ? '' : cell));
    });

    return table.replace(headerMatch[0], cleanedHeader).replace(bodyMatch[0], cleanedBody);
  });

  return output;
}

function removeParameterPlateColumns(html) {
  return (html || '').replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (table) => {
    const text = table.replace(/<[^>]+>/g, ' ');
    if (!/Корпус сверла TPDB/i.test(text) || !/Цена корпуса/i.test(text)) return table;

    const removeIndexes = new Set([4, 5, 6, 7]);
    return table.replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi, (row) => {
      const cells = row.match(/<(?:th|td)\b[^>]*>[\s\S]*?<\/(?:th|td)>/gi) || [];
      if (!cells.length) return row;
      let i = 0;
      return row.replace(/<(?:th|td)\b[^>]*>[\s\S]*?<\/(?:th|td)>/gi, (cell) => (removeIndexes.has(i++) ? '' : cell));
    });
  });
}

function cleanSpecRows(html) {
  let output = html || '';

  const rowPatterns = [
    /<tr>\s*<td>\s*D,\s*(?:диметр|диаметр)\s*пластины\s*<\/td>\s*<td>[\s\S]*?<\/td>\s*<\/tr>/gi,
    /<tr>\s*<td>\s*L,\s*длина\s*режущей\s*кромки\s*<\/td>\s*<td>[\s\S]*?<\/td>\s*<\/tr>/gi,
    /<tr>\s*<td>\s*t,\s*толщина\s*пластины\s*<\/td>\s*<td>[\s\S]*?<\/td>\s*<\/tr>/gi,
    /<tr>\s*<td>\s*Цена[^<]*<\/td>\s*<td>[\s\S]*?<\/td>\s*<\/tr>/gi,
  ];
  for (const pattern of rowPatterns) output = output.replace(pattern, '');

  output = output
    .replace(/;\s*Цена пластины:\s*[^.;<]+(?:\.|;)?/gi, '')
    .replace(/;\s*Цена комплекта пластин:\s*[^.;<]+(?:\.|;)?/gi, '')
    .replace(/;\s*Цена корпуса:\s*[^.;<]+(?:\.|;)?/gi, '')
    .replace(/;\s*D:\s*[^.;<]+(?:\.|;)?/gi, '')
    .replace(/;\s*L:\s*[^.;<]+(?:\.|;)?/gi, '')
    .replace(/;\s*t:\s*[^.;<]+(?:\.|;)?/gi, '');

  output = removeParameterPlateColumns(output);

  output = removeColumnByHeader(output, [
    /^Цена/i,
    /^Цена корпуса/i,
    /^L,\s*длина/i,
    /^D$/i,
    /^D,\s*(?:диметр|диаметр)/i,
    /^t$/i,
    /^t,\s*толщина/i,
  ]);

  output = output
    .replace(/от\s+ф(?=\d)/gi, 'от ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return output;
}

async function getVariations(api, productId) {
  return getAll(api, `products/${productId}/variations`, { orderby: 'id', order: 'asc' });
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

  const products = (await getAll(api, 'products', {
    status: 'publish',
    search: 'TPDB',
    orderby: 'id',
    order: 'asc',
  })).filter(isTpdbProduct);
  const report = [];

  for (const product of products) {
    const cleanedDescription = cleanSpecRows(product.description || '');
    const cleanedShort = cleanSpecRows(product.short_description || '');
    const productChanged = cleanedDescription !== (product.description || '') || cleanedShort !== (product.short_description || '');

    const item = {
      id: product.id,
      sku: product.sku,
      name: product.name,
      productChanged,
      productStillBad: hasBadText(cleanedDescription) || hasBadText(cleanedShort),
      remainingText: '',
      variationsChanged: 0,
      variationsStillBad: 0,
    };
    if (item.productStillBad) {
      const text = `${cleanedDescription} ${cleanedShort}`.replace(/<[^>]+>/g, ' ');
      const match = text.match(/.{0,80}(Цена|D,\s*диметр|D,\s*диаметр|t,\s*толщина).{0,80}/i);
      item.remainingText = match ? match[0].trim() : text.slice(0, 200);
    }

    if (apply && productChanged) {
      await api.put(`products/${product.id}`, {
        description: cleanedDescription,
        short_description: cleanedShort,
      });
    }

    if (product.type === 'variable') {
      const variations = await getVariations(api, product.id);
      for (const variation of variations) {
        const cleanedVariationDescription = cleanSpecRows(variation.description || '');
        const changed = cleanedVariationDescription !== (variation.description || '');
        if (changed) {
          item.variationsChanged += 1;
          if (apply) {
            await api.put(`products/${product.id}/variations/${variation.id}`, {
              description: cleanedVariationDescription,
            });
          }
        }
        if (hasBadText(cleanedVariationDescription)) item.variationsStillBad += 1;
      }
    }

    if (productChanged || item.variationsChanged || item.productStillBad || item.variationsStillBad) {
      report.push(item);
    }
  }

  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'tpdb-description-cleanup-report.json'),
    JSON.stringify({ apply, checkedProducts: products.length, report }, null, 2),
  );

  console.log(
    JSON.stringify(
      {
        apply,
        checkedProducts: products.length,
        changedProducts: report.filter((item) => item.productChanged || item.variationsChanged).length,
        changedVariations: report.reduce((sum, item) => sum + item.variationsChanged, 0),
        stillBadProducts: report.filter((item) => item.productStillBad || item.variationsStillBad).length,
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
