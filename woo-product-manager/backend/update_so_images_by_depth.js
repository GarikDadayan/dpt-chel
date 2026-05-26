const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const TEMPLATE_BY_DEPTH = {
  '2D': 9555,
  '3D': 9691,
  '4D': 9816,
  '5D': 9941,
};

const MARKER_START = '<!-- DPT_SO_DESCRIPTION_IMAGES_START -->';
const MARKER_END = '<!-- DPT_SO_DESCRIPTION_IMAGES_END -->';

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

function productDepth(product) {
  const name = String(product.name || '');
  if (/\b2D\b/i.test(name)) return '2D';
  if (/\b3D\b/i.test(name)) return '3D';
  if (/\b4D\b/i.test(name)) return '4D';
  if (/\b5D\b/i.test(name)) return '5D';
  return null;
}

function isSoBody(product) {
  const name = String(product.name || '');
  return /^SO/i.test(name) && name.includes('Корпуса сверл') && productDepth(product);
}

function stripManagedBlock(description) {
  return String(description || '')
    .replace(new RegExp(`${MARKER_START}[\\s\\S]*?${MARKER_END}`, 'g'), '')
    .replace(/<div[^>]*class="[^"]*\bdpt-so-description-images\b[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '')
    .trim();
}

function imageBlock(images) {
  const items = images
    .map((image) => {
      const src = image.src || '';
      const alt = (image.alt || image.name || '').replace(/"/g, '&quot;');
      return `<img src="${src}" alt="${alt}" style="max-width:260px;height:auto;margin:0 12px 12px 0;" />`;
    })
    .join('');
  return `${MARKER_START}<div class="dpt-so-description-images">${items}</div>${MARKER_END}`;
}

function sameImages(product, images) {
  return product.images.map((image) => image.id).join(',') === images.map((image) => image.id).join(',');
}

async function listAllSoProducts(api) {
  const products = [];
  let page = 1;
  while (true) {
    const response = await api.get('products', {
      search: 'SO',
      status: 'any',
      per_page: 100,
      page,
    });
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

  const templateData = {};
  for (const [depth, id] of Object.entries(TEMPLATE_BY_DEPTH)) {
    const template = (await api.get(`products/${id}`)).data;
    if (!template.images?.length) throw new Error(`Template ${id} for ${depth} has no product images`);
    templateData[depth] = {
      images: template.images.map((image) => ({ id: image.id })),
      block: imageBlock(template.images),
    };
  }

  const products = await listAllSoProducts(api);
  const report = [];

  for (const product of products) {
    const depth = productDepth(product);
    const template = templateData[depth];
    const cleanDescription = stripManagedBlock(product.description);
    const nextDescription = `${template.block}${cleanDescription ? `\n${cleanDescription}` : ''}`;
    const patch = {};

    if (!sameImages(product, template.images)) patch.images = template.images;
    if (nextDescription !== String(product.description || '')) patch.description = nextDescription;

    if (apply && Object.keys(patch).length > 0) {
      await api.put(`products/${product.id}`, patch);
    }

    report.push({
      action: Object.keys(patch).length ? (apply ? 'updated' : 'would-update') : 'skip',
      id: product.id,
      name: product.name,
      depth,
      galleryImages: template.images.length,
      descriptionImages: /<img\b/i.test(nextDescription),
      changed: Object.keys(patch),
    });
  }

  const result = { apply, templates: TEMPLATE_BY_DEPTH, total: report.length, report };
  fs.writeFileSync(path.join(__dirname, '..', '..', 'so-images-by-depth-report.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
