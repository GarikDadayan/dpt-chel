// Account client: talks to the PHP backend (/auth.php) and keeps a
// localStorage cache of the current user for instant UI rendering.

export const AUTH_STORAGE_KEY = "dpt-auth-user";

async function api(action, payload = {}) {
  const res = await fetch(`/auth.php?action=${encodeURIComponent(action)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(payload),
  });

  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok || data.ok === false) {
    throw new Error(data.error || "Сервис временно недоступен. Попробуйте позже.");
  }
  return data;
}

export function getStoredUser() {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Update the cached user locally (e.g. after a profile edit).
export function storeUser(patch) {
  const existing = getStoredUser();
  if (!existing) return null;
  return cacheUser({ ...existing, ...patch });
}

function cacheUser(user) {
  if (typeof window === "undefined") return user;
  if (user) {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  } else {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  }
  window.dispatchEvent(new CustomEvent("dpt-auth-change", { detail: user }));
  return user;
}

export async function loginUser({ login, password }) {
  const data = await api("login", { login, password });
  return cacheUser(data.user);
}

export async function registerUser({ name, email, phone, password }) {
  const data = await api("register", { name, email, phone, password });
  return cacheUser(data.user);
}

export function logoutUser() {
  cacheUser(null);
  api("logout").catch(() => {});
}

// Re-validate the cached session against the server (call from account pages).
export async function refreshUser() {
  try {
    const data = await api("me");
    return cacheUser(data.user);
  } catch {
    return getStoredUser();
  }
}

// --- server sync for profile & orders (best effort) ---

export function pushProfile(profile) {
  if (!getStoredUser()) return;
  api("profile_save", { profile }).catch(() => {});
}

export async function pullProfile() {
  if (!getStoredUser()) return null;
  try {
    const data = await api("profile_get");
    return data.profile || null;
  } catch {
    return null;
  }
}

export function pushOrder(order) {
  api("order_add", { order }).catch(() => {});
}

export async function pullOrders() {
  if (!getStoredUser()) return null;
  try {
    const data = await api("orders_get");
    return Array.isArray(data.orders) ? data.orders : null;
  } catch {
    return null;
  }
}
