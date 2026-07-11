const FAVORITES_STORAGE_KEY = "dpt-favorites";

export function getStoredFavorites() {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredFavorites(slugs) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(slugs));
  window.dispatchEvent(new CustomEvent("dpt-favorites-change", { detail: slugs }));
}

export function isFavorite(slug, slugs = getStoredFavorites()) {
  return slugs.includes(slug);
}

export function toggleFavorite(slug) {
  const current = getStoredFavorites();
  const next = current.includes(slug)
    ? current.filter((item) => item !== slug)
    : [...current, slug];
  saveStoredFavorites(next);
  return next;
}
