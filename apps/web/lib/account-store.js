import { getStoredUser, storeUser } from "./mock-auth";

export const ACCOUNT_PROFILE_KEY = "dpt-account-profile";
export const ACCOUNT_DOWNLOADS_KEY = "dpt-account-downloads";
export const ACCOUNT_ORDERS_KEY = "dpt-account-orders";

const defaultProfile = {
  fullName: "",
  firstName: "",
  lastName: "",
  displayName: "",
  email: "",
  phone: "",
  birthDate: "",
  gender: "Не указан",
  position: "",
  accountType: "Юридическое лицо",
  avatar: "",
  bio: "",
  companyName: "",
  companyShortName: "",
  companyPhone: "",
  inn: "",
  kpp: "",
  ogrn: "",
  okpo: "",
  site: "",
  taxSystem: "",
  vatStatus: "",
  legalAddress: "",
  postalAddress: "",
  shippingAddress: "",
  billingAddress: "",
  bankName: "",
  bik: "",
  accountNumber: "",
  correspondentAccount: "",
  paymentPurpose: "",
  comment: "",
  notificationsEmail: true,
  notificationsSms: false,
  notificationsNews: true,
  twoFactorEnabled: false,
};

function safeRead(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getStoredProfile() {
  const user = getStoredUser();
  const stored = safeRead(ACCOUNT_PROFILE_KEY, {});

  return {
    ...defaultProfile,
    ...stored,
    fullName: stored.fullName || user?.name || "",
    displayName: stored.displayName || user?.name || user?.login || "",
    email: stored.email || user?.email || "",
    phone: stored.phone || user?.phone || "",
    accountType: stored.accountType || user?.accountType || defaultProfile.accountType,
  };
}

export function saveStoredProfile(nextProfile) {
  const normalized = {
    ...defaultProfile,
    ...nextProfile,
  };

  safeWrite(ACCOUNT_PROFILE_KEY, normalized);

  const user = getStoredUser();
  if (user) {
    storeUser({
      ...user,
      name: normalized.displayName || normalized.fullName || user.name,
      email: normalized.email || user.email,
      phone: normalized.phone || user.phone,
      accountType: normalized.accountType || user.accountType,
    });
  }

  window.dispatchEvent(new CustomEvent("dpt-account-profile-change", { detail: normalized }));
  window.dispatchEvent(new CustomEvent("dpt-auth-change", { detail: getStoredUser() }));
  return normalized;
}

export function getStoredDownloads() {
  return safeRead(ACCOUNT_DOWNLOADS_KEY, []);
}

export function saveStoredDownloads(files) {
  safeWrite(ACCOUNT_DOWNLOADS_KEY, files);
  window.dispatchEvent(new CustomEvent("dpt-account-downloads-change", { detail: files }));
  return files;
}

export function addStoredDownloads(fileList, category = "Другое") {
  const current = getStoredDownloads();
  const next = [
    ...fileList.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      name: file.name,
      category,
      size: file.size,
      uploadedAt: new Date().toISOString(),
      extension: file.name.split(".").pop()?.toUpperCase() || "FILE",
    })),
    ...current,
  ];

  return saveStoredDownloads(next);
}

function normalizeOrderStatus(status) {
  const value = (status || "").toLowerCase();
  if (value.includes("достав")) return "Доставлен";
  if (value.includes("отмен")) return "Отменен";
  if (value.includes("отправ")) return "Отправлен";
  if (value.includes("обраб")) return "В обработке";
  if (value.includes("нов")) return "Новый";
  return status || "Новый";
}

export function getStoredOrders() {
  const candidates = [
    safeRead(ACCOUNT_ORDERS_KEY, null),
    safeRead("dpt-orders", null),
    safeRead("dpt-real-orders", null),
    safeRead("dpt-checkout-orders", null),
  ].find((entry) => Array.isArray(entry));

  if (!candidates) return [];

  return candidates
    .map((order, index) => ({
      id: order?.id || order?.number || `#${10450 + index}`,
      itemsCount: order?.itemsCount || order?.items?.length || 0,
      date: order?.date || order?.createdAt || new Date().toISOString(),
      status: normalizeOrderStatus(order?.status),
      total: Number(order?.total || order?.amount || 0),
      payment: order?.payment || order?.paymentStatus || "",
      delivery: order?.delivery || order?.deliveryMethod || "",
    }))
    .filter((order) => order.id);
}

export function saveStoredOrders(orders) {
  safeWrite(ACCOUNT_ORDERS_KEY, orders);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("dpt-account-orders-change", { detail: orders }));
  }
  return orders;
}

export function addStoredOrder(order) {
  const current = getStoredOrdersRaw();
  const next = [order, ...current];
  return saveStoredOrders(next);
}

function getStoredOrdersRaw() {
  return (
    [safeRead(ACCOUNT_ORDERS_KEY, null), safeRead("dpt-orders", null), safeRead("dpt-real-orders", null), safeRead("dpt-checkout-orders", null)].find(
      (entry) => Array.isArray(entry)
    ) || []
  );
}

export function formatDate(value, withTime = false) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(date);
}

export function formatFileSize(size) {
  const bytes = Number(size || 0);
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} МБ`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
  return `${bytes} Б`;
}

export function formatPrice(value) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export function getDerivedAddresses(profile) {
  const entries = [];
  if (profile.shippingAddress) {
    entries.push({
      id: "shipping",
      title: "Адрес доставки",
      badge: "Основной адрес",
      address: profile.shippingAddress,
      person: profile.fullName || profile.displayName || "—",
      phone: profile.phone || "—",
    });
  }
  if (profile.billingAddress) {
    entries.push({
      id: "billing",
      title: "Адрес выставления счета",
      badge: "Документы",
      address: profile.billingAddress,
      person: profile.companyName || profile.fullName || "—",
      phone: profile.companyPhone || profile.phone || "—",
    });
  }
  if (profile.legalAddress) {
    entries.push({
      id: "legal",
      title: "Юридический адрес",
      badge: "Компания",
      address: profile.legalAddress,
      person: profile.companyName || "—",
      phone: profile.companyPhone || profile.phone || "—",
    });
  }
  if (profile.postalAddress) {
    entries.push({
      id: "postal",
      title: "Почтовый адрес",
      badge: "Корреспонденция",
      address: profile.postalAddress,
      person: profile.companyName || profile.fullName || "—",
      phone: profile.companyPhone || profile.phone || "—",
    });
  }
  return entries;
}

export function getDerivedRequisites(profile) {
  return {
    companyName: profile.companyName,
    companyShortName: profile.companyShortName,
    inn: profile.inn,
    kpp: profile.kpp,
    ogrn: profile.ogrn,
    okpo: profile.okpo,
    taxSystem: profile.taxSystem,
    vatStatus: profile.vatStatus,
    legalAddress: profile.legalAddress,
    postalAddress: profile.postalAddress,
    companyPhone: profile.companyPhone || profile.phone,
    email: profile.email,
    site: profile.site,
    bankName: profile.bankName,
    bik: profile.bik,
    accountNumber: profile.accountNumber,
    correspondentAccount: profile.correspondentAccount,
    paymentPurpose: profile.paymentPurpose,
  };
}
