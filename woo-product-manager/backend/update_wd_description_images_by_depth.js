const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const TEMPLATE_BY_DEPTH = {
  '3D': 9215,
  '4D': 9236,
  '5D': 9436,
};

const MARKER_START = '<!-- DPT_WD_DESCRIPTION_IMAGES_START -->';
const MARKER_END = '<!-- DPT_WD_DESCRIPTION_IMAGES_END -->';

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
  if (/\b3D\b/i.test(name)) return '3D';
  if (/\b4D\b/i.test(name)) return '4D';
  if (/\b5D\b/i.test(name)) return '5D';
  return null;
}

function stripManagedBlock(description) {
  return String(description || '')
    .replace(new RegExp(`${MARKER_START}[\\s\\S]*?${MARKER_END}`, 'g'), '')
    .replace(/<div[^>]*class="[^"]*\bdpt-product-description-images\b[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '')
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

  return `${MARKER_START}<div class="dpt-product-description-images">${items}</div>${MARKER_END}`;
}

async function listWdProducts(api) {
  const products = [];
  let page = 1;
  while (true) {
    const response = await api.get('products', {
      search: 'WD',
      status: 'any',
      per_page: 100,
      page,
    });
    products.push(...response.data);
    if (response.data.length < 100) break;
    page += 1;
  }

  return products.filter((product) => {
    const name = String(product.name || '');
    return /^WD/i.test(name) && name.includes('Корпуса сверл') && productDepth(product);
  });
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

  const blocksByDepth = {};
  for (const [depth, id] of Object.entries(TEMPLATE_BY_DEPTH)) {
    const template = (await api.get(`products/${id}`)).data;
    if (!template.images?.length) throw new Error(`Template ${id} for ${depth} has no images`);
    blocksByDepth[depth] = imageBlock(template.images);
  }

  const products = await listWdProducts(api);
  const report = [];

  for (const product of products) {
    const depth = productDepth(product);
    const cleanDescription = stripManagedBlock(product.description);
    const nextDescription = `${blocksByDepth[depth]}${cleanDescription ? `\n${cleanDescription}` : ''}`;
    const changed = nextDescription !== String(product.description || '');

    if (apply && changed) {
      await api.put(`products/${product.id}`, { description: nextDescription });
    }

    report.push({
      action: changed ? (apply ? 'updated' : 'would-update') : 'skip',
      id: product.id,
      name: product.name,
      depth,
      hasImagesInDescription: /<img\b/i.test(nextDescription),
    });
  }

  const result = { apply, templates: TEMPLATE_BY_DEPTH, total: report.length, report };
  fs.writeFileSync(
    path.join(__dirname, '..', '..', 'wd-description-images-by-depth-report.json'),
    JSON.stringify(result, null, 2),
  );
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
