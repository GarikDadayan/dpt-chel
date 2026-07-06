const CART_STORAGE_KEY = "dpt-cart";

export function getStoredCart() {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredCart(items) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent("dpt-cart-change", { detail: items }));
}

export function addCartItem(item) {
  const current = getStoredCart();
  const existingIndex = current.findIndex(
    (entry) => entry.slug === item.slug && entry.variantId === item.variantId
  );

  if (existingIndex >= 0) {
    const next = [...current];
    next[existingIndex] = {
      ...next[existingIndex],
      quantity: next[existingIndex].quantity + item.quantity,
    };
    saveStoredCart(next);
    return next;
  }

  const next = [...current, item];
  saveStoredCart(next);
  return next;
}

export function updateCartItemQuantity(slug, variantId, quantity) {
  const current = getStoredCart();
  const next = current
    .map((entry) =>
      entry.slug === slug && entry.variantId === variantId
        ? { ...entry, quantity: Math.max(1, quantity) }
        : entry
    )
    .filter((entry) => entry.quantity > 0);

  saveStoredCart(next);
  return next;
}

export function removeCartItem(slug, variantId) {
  const current = getStoredCart();
  const next = current.filter(
    (entry) => !(entry.slug === slug && entry.variantId === variantId)
  );
  saveStoredCart(next);
  return next;
}

export function clearStoredCart() {
  saveStoredCart([]);
}

export function getCartCount(items = getStoredCart()) {
  return items.reduce((sum, item) => sum + (item.quantity || 0), 0);
}

export function getCartTotal(items = getStoredCart()) {
  return items.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);
}
