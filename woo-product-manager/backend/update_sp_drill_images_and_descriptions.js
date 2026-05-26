const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const TEMPLATE_ID = 8340;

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

async function listAllProducts(api) {
  const products = [];
  let page = 1;
  while (true) {
    const response = await api.get('products', {
      status: 'any',
      per_page: 100,
      page,
    });
    products.push(...response.data);
    if (response.data.length < 100) break;
    page += 1;
  }
  return products;
}

function cleanDescription(html) {
  return String(html || '')
    .replace(/<tr>\s*<td>Фото<\/td>\s*<td>Без фото<\/td>\s*<\/tr>/gi, '')
    .replace(/\s*Добавлены без фото по каталогу\./gi, '')
    .replace(/\s*Добавлен без фото по каталогу\./gi, '')
    .replace(/<p>\s*Без фото\.?\s*<\/p>/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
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

  const template = (await api.get(`products/${TEMPLATE_ID}`)).data;
  const images = template.images.map((image) => ({ id: image.id }));
  if (images.length === 0) {
    throw new Error(`Template product ${TEMPLATE_ID} has no images`);
  }

  const products = (await listAllProducts(api)).filter((product) =>
    /^SP/i.test(product.name) && product.name.includes('Корпуса сверл'),
  );

  const report = [];
  for (const product of products) {
    const payload = {
      images,
      description: cleanDescription(product.description),
      short_description: cleanDescription(product.short_description),
    };
    const changed =
      product.images.map((image) => image.id).join(',') !== images.map((image) => image.id).join(',') ||
      payload.description !== product.description ||
      payload.short_description !== product.short_description;

    if (!apply) {
      report.push({ action: changed ? 'would-update' : 'skip', id: product.id, name: product.name, images: images.length });
      continue;
    }

    if (changed) {
      await api.put(`products/${product.id}`, payload);
      report.push({ action: 'updated', id: product.id, name: product.name, images: images.length });
    } else {
      report.push({ action: 'skip', id: product.id, name: product.name, images: images.length });
    }
  }

  const reportPath = path.join(__dirname, '..', '..', 'sp-drill-images-descriptions-report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ apply, templateId: TEMPLATE_ID, images, report }, null, 2));
  console.log(JSON.stringify({ apply, templateId: TEMPLATE_ID, images, report }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
