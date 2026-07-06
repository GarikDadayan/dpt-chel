import catalogData from "../../../packages/data/catalog.generated.json";

function normalizeBrandName(value = "") {
  return String(value).replaceAll("D&amp;amp;P", "D&P").replaceAll("D&amp;P", "D&P");
}

export function getSiteData() {
  return catalogData.site;
}

export function getTopCategories() {
  return catalogData.topCategories;
}

export function getBrands() {
  return catalogData.brands.map((item) => normalizeBrandName(item));
}

export function getAllProducts() {
  return catalogData.products.map((item) => ({
    ...item,
    brand: normalizeBrandName(item.brand),
  }));
}

export function getCatalogData(query = {}) {
  let products = [...getAllProducts()];

  if (query.category) {
    products = products.filter((item) => item.topCategory === query.category);
  }
  if (query.subcategory) {
    products = products.filter((item) => item.subcategory === query.subcategory);
  }
  if (query.brand) {
    products = products.filter((item) => item.brand === query.brand);
  }
  if (query.availability === "in-stock") {
    products = products.filter((item) => item.stockStatus === "in-stock");
  }
  if (query.availability === "preorder") {
    products = products.filter((item) => item.stockStatus === "preorder");
  }
  if (query.search) {
    const search = String(query.search).toLowerCase();
    products = products.filter((item) =>
      [item.name, item.sku, item.brand, item.description, item.subcategory]
        .join(" ")
        .toLowerCase()
        .includes(search)
    );
  }

  if (query.sort === "price-asc") {
    products.sort((a, b) => a.priceMin - b.priceMin);
  } else if (query.sort === "price-desc") {
    products.sort((a, b) => b.priceMin - a.priceMin);
  } else if (query.sort === "name") {
    products.sort((a, b) => a.name.localeCompare(b.name, "ru"));
  }

  const page = Math.max(1, Number(query.page || 1));
  const pageSize = Math.max(1, Number(query.pageSize || products.length || 1));
  const start = (page - 1) * pageSize;
  const paged = products.slice(start, start + pageSize);

  return {
    site: getSiteData(),
    topCategories: getTopCategories(),
    brands: getBrands(),
    products: paged,
    total: products.length,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(products.length / pageSize)),
  };
}

export function getProductBySlug(slug) {
  return getAllProducts().find((item) => item.slug === slug) ?? null;
}

export function getAllProductSlugs() {
  return getAllProducts().map((item) => item.slug);
}
