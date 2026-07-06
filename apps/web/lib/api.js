const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:4000/api";

export async function fetchCatalog(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  });
  const response = await fetch(`${API_URL}/catalog?${search.toString()}`, {
    cache: "no-store",
  });
  return response.json();
}

export async function fetchProduct(slug) {
  const response = await fetch(`${API_URL}/products/${slug}`, { cache: "no-store" });
  return response.json();
}
