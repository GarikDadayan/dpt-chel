const fs = require('fs');
const path = require('path');
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

const TEMPLATE_BY_DEPTH = {
  '3D': 9215,
  '4D': 9236,
  '5D': 9436,
};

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
      search: 'WD',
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

function productDepth(product) {
  const name = String(product.name || '');
  if (/\b3D\b/i.test(name)) return '3D';
  if (/\b4D\b/i.test(name)) return '4D';
  if (/\b5D\b/i.test(name)) return '5D';
  return null;
}

function sameImages(product, images) {
  return product.images.map((image) => image.id).join(',') === images.map((image) => image.id).join(',');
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

  const imagesByDepth = {};
  for (const [depth, id] of Object.entries(TEMPLATE_BY_DEPTH)) {
    const product = (await api.get(`products/${id}`)).data;
    imagesByDepth[depth] = product.images.map((image) => ({ id: image.id }));
    if (imagesByDepth[depth].length === 0) {
      throw new Error(`Template ${id} for ${depth} has no images`);
    }
  }

  const products = (await listAllProducts(api)).filter((product) => {
    const name = String(product.name || '');
    return /^WD/i.test(name) && name.includes('Корпуса сверл') && productDepth(product);
  });

  const report = [];
  for (const product of products) {
    const depth = productDepth(product);
    const images = imagesByDepth[depth];
    const changed = !sameImages(product, images);

    if (!apply) {
      report.push({ action: changed ? 'would-update' : 'skip', id: product.id, name: product.name, depth, images: images.length });
      continue;
    }

    if (changed) {
      await api.put(`products/${product.id}`, { images });
      report.push({ action: 'updated', id: product.id, name: product.name, depth, images: images.length });
    } else {
      report.push({ action: 'skip', id: product.id, name: product.name, depth, images: images.length });
    }
  }

  const reportPath = path.join(__dirname, '..', '..', 'wd-images-by-depth-report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ apply, templates: TEMPLATE_BY_DEPTH, report }, null, 2));
  console.log(JSON.stringify({ apply, templates: TEMPLATE_BY_DEPTH, report }, null, 2));
}

main().catch((error) => {
  console.error(error.response?.data || error.message || String(error));
  process.exit(1);
});
