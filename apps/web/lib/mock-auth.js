export const AUTH_STORAGE_KEY = "dpt-auth-user";

function nowIso() {
  return new Date().toISOString();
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

export function storeUser(user) {
  if (typeof window === "undefined") return null;

  const existing = getStoredUser();

  const payload = {
    id: user?.id ?? existing?.id ?? "demo-user",
    name: user?.name ?? existing?.name ?? "Пользователь",
    email: user?.email ?? existing?.email ?? "",
    phone: user?.phone ?? existing?.phone ?? "",
    login: user?.login ?? existing?.login ?? user?.email ?? "user",
    registeredAt: user?.registeredAt ?? existing?.registeredAt ?? nowIso(),
    lastLoginAt: user?.lastLoginAt ?? nowIso(),
    accountType: user?.accountType ?? existing?.accountType ?? "Юридическое лицо",
  };

  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload));
  return payload;
}

export function loginUser(payload) {
  return storeUser({
    id: payload?.id || "demo-user",
    name: payload?.name || payload?.login || "Пользователь",
    email: payload?.email || "",
    phone: payload?.phone || "",
    login: payload?.login || payload?.email || "user",
    lastLoginAt: nowIso(),
  });
}

export function registerUser(payload) {
  return storeUser({
    id: "demo-user",
    name: payload?.name || "Новый пользователь",
    email: payload?.email || "",
    phone: payload?.phone || "",
    login: payload?.email || payload?.name || "user",
    registeredAt: nowIso(),
    lastLoginAt: nowIso(),
  });
}

export function logoutUser() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
}
