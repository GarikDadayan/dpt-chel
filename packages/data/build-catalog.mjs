import fs from "fs";
import path from "path";

const root = process.cwd();
const outDir = path.join(root, "packages", "data");
const outFile = path.join(outDir, "catalog.generated.json");

const readJson = (file) =>
  JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));

const stripHtml = (value = "") =>
  String(value)
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

const decodeSlug = (value = "") => {
  try {
    return decodeURIComponent(String(value)).replace(/%/g, "");
  } catch {
    return String(value);
  }
};

const slugify = (value = "") =>
  String(value)
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^a-zа-я0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "");

const toAmount = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const raw = String(value).replace(",", ".").replace(/[^\d.]/g, "");
  if (!raw) return null;
  const num = Number(raw);
  if (!Number.isFinite(num)) return null;
  return num >= 10000 ? num / 100 : num;
};

const formatRub = (value) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    minimumFractionDigits: 2,
  }).format(value);

const categories = readJson("tmp/categories.json");
const categoryById = new Map(categories.map((item) => [Number(item.id), item]));

const topCategoryDefs = [
  {
    slug: "tochenie",
    name: "Точение",
    description: "Пластины, державки и решения для наружного и внутреннего точения.",
    image:
      "https://dpt-chel.ru/wp-content/uploads/2026/05/%D1%84%D0%BE%D1%82%D0%BE-%D0%BF%D0%BB%D0%B0%D1%81%D1%82%D0%B8%D0%BD%D1%8B-%D1%81%D0%B0%D0%B9%D1%82.jpg",
  },
  {
    slug: "obrabotka-otverstiy",
    name: "Обработка отверстий",
    description: "Сверла, корпусные системы, пластины и комплектующие для сверления.",
    image: "https://dpt-chel.ru/wp-content/uploads/2026/04/GSK1.jpg",
  },
  {
    slug: "frezerovanie",
    name: "Фрезерование",
    description: "Концевые и корпусные фрезы, фрезерные пластины и аксессуары.",
    image:
      "https://dpt-chel.ru/wp-content/uploads/2026/04/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-%D0%BE%D1%82-2026-04-26-18-47-06.png",
  },
  {
    slug: "osnastka-dlya-stankov",
    name: "Оснастка для станков",
    description: "Патроны, оправки, цанги и инструментальная оснастка.",
    image:
      "https://dpt-chel.ru/wp-content/uploads/2026/04/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-%D0%BE%D1%82-2026-04-26-18-47-06.png",
  },
  {
    slug: "spetsialnyy-instrument",
    name: "Специальный инструмент",
    description: "Нестандартные решения под конкретные задачи и производство.",
    image:
      "https://dpt-chel.ru/wp-content/uploads/2026/04/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-%D0%BE%D1%82-2026-04-26-18-47-06.png",
  },
];

const topCategoryMap = new Map(topCategoryDefs.map((item) => [item.slug, item]));

const resolveTopCategory = ({ name = "", categories = [], file = "" }) => {
  const text = `${name} ${categories.join(" ")} ${file}`.toLowerCase();
  if (
    text.includes("оснаст") ||
    text.includes("патрон") ||
    text.includes("цанг") ||
    text.includes("оправк") ||
    text.includes("bt") ||
    text.includes("hsk")
  ) {
    return "osnastka-dlya-stankov";
  }
  if (
    text.includes("сверл") ||
    text.includes("drill") ||
    text.includes("корпуса сверл") ||
    text.includes("tpd") ||
    text.includes("hld") ||
    text.includes("te ")
  ) {
    return "obrabotka-otverstiy";
  }
  if (
    text.includes("пластин") ||
    text.includes("державк") ||
    text.includes("точен")
  ) {
    return "tochenie";
  }
  if (text.includes("фрез")) {
    return "frezerovanie";
  }
  if (text.includes("спец")) {
    return "spetsialnyy-instrument";
  }
  return "osnastka-dlya-stankov";
};

const normalizeCategoryNames = (refs = []) =>
  refs
    .map((entry) => {
      if (!entry) return null;
      if (typeof entry === "string") return entry;
      if (entry.name) return entry.name;
      if (entry.id && categoryById.has(Number(entry.id))) {
        return categoryById.get(Number(entry.id)).name;
      }
      return null;
    })
    .filter(Boolean);

const buildVariantLabel = (variation) => {
  const attrs = variation?.attributes || [];
  const base = attrs
    .map((item) => `${item.name}: ${item.option || item.value || item.slug || "вариант"}`)
    .join(" / ");
  return base || variation?.sku || "Вариант";
};

const normalizeEntry = (entry, sourceFile, index) => {
  const base = entry.product || entry;
  const variations = entry.variations || entry.create || [];
  const categoryNames = normalizeCategoryNames(base.categories);
  const topCategory = resolveTopCategory({
    name: base.name,
    categories: categoryNames,
    file: sourceFile,
  });
  const subcategory =
    categoryNames[0] ||
    ({
      "hld-products.json": "Корончатые сверла HLD",
      "te-dx2-grouped-products.json": "Быстросменные сверла TE",
      "tpd-insert-grouped-products.json": "Пластины и корпуса TPD",
      "tmp/tooling-products.json": "Оснастка и патроны",
      "tmp/drill-products.json": "Сверла и корпусные системы",
      "tmp/plate-products.json": "Твердосплавные пластины",
    }[sourceFile] || "Каталог");

  const priceCandidates = [
    toAmount(base?.prices?.price),
    toAmount(base?.prices?.regular_price),
    toAmount(base?.regular_price),
    ...variations.map((item) => toAmount(item.regular_price || item.price)).filter(Boolean),
  ].filter(Boolean);

  const minPrice = priceCandidates.length ? Math.min(...priceCandidates) : 0;
  const maxPrice = priceCandidates.length ? Math.max(...priceCandidates) : minPrice;

  const variants = variations.length
    ? variations.map((variation, idx) => ({
        id: `${slugify(base.sku || base.name)}-${idx + 1}`,
        label: buildVariantLabel(variation),
        sku: variation.sku || `${base.sku || slugify(base.name)}-${idx + 1}`,
        price: toAmount(variation.regular_price || variation.price) || minPrice,
        stock: "preorder",
      }))
    : [
        {
          id: `${slugify(base.sku || base.name)}-1`,
          label:
            base.attributes?.[0]?.options?.[0]
              ? `${base.attributes[0].name}: ${base.attributes[0].options[0]}`
              : "Стандарт",
          sku: base.sku || `${slugify(base.name)}-1`,
          price: minPrice,
          stock: "preorder",
        },
      ];

  const availabilityText =
    base?.stock_availability?.text ||
    (stripHtml(base.description).toLowerCase().includes("под заказ")
      ? "Под заказ"
      : base?.is_in_stock
        ? "В наличии"
        : "Под заказ");

  const status =
    availabilityText.toLowerCase().includes("налич")
      ? "in-stock"
      : availabilityText.toLowerCase().includes("пред")
        ? "preorder"
        : "preorder";

  return {
    id: Number(base.id || 100000 + index),
    name: base.name,
    slug: slugify(decodeSlug(base.slug || base.sku || base.name)),
    sku: base.sku || `SKU-${100000 + index}`,
    description: stripHtml(base.description),
    shortDescription: stripHtml(base.short_description),
    topCategory,
    subcategory,
    categories: categoryNames,
    brand:
      base.brands?.[0]?.name ||
      (base.name?.includes("D&P") ? "D&P Tools" : "Промышленный инструмент"),
    stockStatus: status,
    stockLabel: availabilityText,
    priceMin: minPrice,
    priceMax: maxPrice,
    priceLabel:
      minPrice && maxPrice && minPrice !== maxPrice
        ? `от ${formatRub(minPrice)}`
        : formatRub(minPrice || 0),
    image:
      base.images?.[0]?.src ||
      base.images?.[0]?.thumbnail ||
      topCategoryMap.get(topCategory)?.image ||
      null,
    variants,
    sourceFile,
  };
};

const sourceFiles = [
  "tmp/tooling-products.json",
  "tmp/drill-products.json",
  "tmp/plate-products.json",
  "hld-products.json",
  "te-dx2-grouped-products.json",
  "tpd-insert-grouped-products.json",
];

const products = sourceFiles.flatMap((file) => {
  const data = readJson(file);
  const list = Array.isArray(data) ? data : data.products || data.create || [];
  return list.map((entry, index) => normalizeEntry(entry, path.basename(file), index));
});

const dedupedProducts = Array.from(
  new Map(products.map((item) => [`${item.slug}-${item.sku}`, item])).values()
);

const subcategoryMap = new Map();
for (const product of dedupedProducts) {
  const key = `${product.topCategory}:${product.subcategory}`;
  if (!subcategoryMap.has(key)) {
    subcategoryMap.set(key, {
      slug: slugify(product.subcategory),
      name: product.subcategory,
      topCategory: product.topCategory,
      productCount: 0,
    });
  }
  subcategoryMap.get(key).productCount += 1;
}

const topCategories = topCategoryDefs.map((item) => ({
  ...item,
  productCount: dedupedProducts.filter((product) => product.topCategory === item.slug).length,
  subcategories: Array.from(subcategoryMap.values()).filter(
    (sub) => sub.topCategory === item.slug
  ),
}));

const brands = Array.from(new Set(dedupedProducts.map((product) => product.brand))).sort();

const output = {
  generatedAt: new Date().toISOString(),
  site: {
    name: "D&P Tools",
    description:
      "Поставка металлорежущего инструмента и оснастки для ЧПУ и универсальных станков.",
    phone: "+7 (963) 084-47-86",
    email: "info@dpt-ural.ru",
    address: "Россия, Челябинская обл, г.Челябинск, ул Косарева, д 75, офис 18",
  },
  topCategories,
  products: dedupedProducts,
  brands,
};

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(output, null, 2));
console.log(`Generated ${outFile} with ${output.products.length} products.`);
