const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const TEMPLATE_PRODUCT_ID = 9644;

const OLD_MARKER_START = '<!-- DPT_SO_DESCRIPTION_IMAGES_START -->';
const OLD_MARKER_END = '<!-- DPT_SO_DESCRIPTION_IMAGES_END -->';
const MARKER_START = '<!-- DPT_SO_SINGLE_DESCRIPTION_IMAGE_START -->';
const MARKER_END = '<!-- DPT_SO_SINGLE_DESCRIPTION_IMAGE_END -->';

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

function isSoBody(product) {
  const name = String(product.name || '');
  return /^SO/i.test(name) && name.includes('Корпуса сверл') && /\b[2345]D\b/i.test(name);
}

function stripManagedImages(description) {
  return String(description || '')
    .replace(new RegExp(`${OLD_MARKER_START}[\\s\\S]*?${OLD_MARKER_END}`, 'g'), '')
    .replace(new RegExp(`${MARKER_START}[\\s\\S]*?${MARKER_END}`, 'g'), '')
    .replace(/<div[^>]*class="[^"]*\bdpt-so-description-images\b[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '')
    .replace(/<div[^>]*class="[^"]*\bdpt-so-single-description-image\b[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '')
    .replace(/<p>\s*<img\b[^>]*>\s*<\/p>/gi, '')
    .replace(/<div[^>]*>\s*<img\b[^>]*>\s*<\/div>/gi, '')
    .replace(/<img\b[^>]*>/gi, '')
    .trim();
}

function firstImageFromDescription(description) {
  const firstImg = String(description || '').match(/<img\b[^>]*>/i);
  if (firstImg) return `<div class="dpt-so-single-description-image">${firstImg[0]}</div>`;
  return '';
}

function firstGalleryImageBlock(product) {
  const image = product.images?.[0];
  if (!image?.src) return '';
  const alt = (image.alt || image.name || product.name || '').replace(/"/g, '&quot;');
  return `<div class="dpt-so-single-description-image"><img src="${image.src}" alt="${alt}" style="max-width:360px;height:auto;margin:14px 0;" /></div>`;
}

function normalizeImageBlock(block) {
  if (!block) return '';
  return `${MARKER_START}${block}${MARKER_END}`;
}

function insertAfterCharacteristics(description, imageBlock) {
  const html = stripManagedImages(description);
  if (!imageBlock) return html;

  const paramsIndex = html.search(/<h2>\s*Параметры\s*<\/h2>/i);
  if (paramsIndex >= 0) {
    return `${html.slice(0, paramsIndex).trim()}\n${imageBlock}\n${html.slice(paramsIndex).trim()}`;
  }

  const specTableMatch = html.match(/<h2>\s*Характеристики\s*<\/h2>[\s\S]*?<\/table>/i);
  if (specTableMatch?.index !== undefined) {
    const end = specTableMatch.index + specTableMatch[0].length;
    return `${html.slice(0, end).trim()}\n${imageBlock}\n${html.slice(end).trim()}`;
  }

  return `${imageBlock}\n${html}`;
}

async function listAllSoProducts(api) {
  const products = [];
  let page = 1;
  while (true) {
    const response = await api.get('products', { search: 'SO', status: 'any', per_page: 100, page });
    products.push(...response.data);
    if (response.data.length < 100) break;
    page += 1;
  }
  return products.filter(isSoBody);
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

  const template = (await api.get(`products/${TEMPLATE_PRODUCT_ID}`)).data;
  const cleanTemplateDescription = stripManagedImages(template.description);
  const templateImageBlock = normalizeImageBlock(
    firstImageFromDescription(cleanTemplateDescription) || firstGalleryImageBlock(template),
  );
  if (!templateImageBlock) throw new Error(`Template ${TEMPLATE_PRODUCT_ID} has no description or gallery image`);

  const products = await listAllSoProducts(api);
  const report = [];

  for (const product of products) {
    const nextDescription = insertAfterCharacteristics(product.description, templateImageBlock);
    const changed = nextDescription !== String(product.description || '');
    if (apply && changed) await api.put(`products/${product.id}`, { description: nextDescription });

    report.push({
      action: changed ? (apply ? 'updated' : 'would-update') : 'skip',
      id: product.id,
      name: product.name,
      imgCount: (nextDescription.match(/<img\b/gi) || []).length,
      imageBeforeParams: /<img\b[\s\S]*?<h2>\s*Параметры\s*<\/h2>/i.test(nextDescription),
    });
  }

  const result = { apply, template: TEMPLATE_PRODUCT_ID, total: report.length, report };
  fs.writeFileSync(path.join(__dirname, '..', '..', 'so-description-single-image-fix-report.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
