"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  addStoredDownloads,
  formatDate,
  formatFileSize,
  formatPrice,
  getDerivedAddresses,
  getDerivedRequisites,
  getStoredDownloads,
  getStoredOrders,
  getStoredProfile,
  saveStoredOrders,
  saveStoredProfile,
} from "../../../lib/account-store";
import {
  getStoredUser,
  logoutUser,
  pullOrders,
  pullProfile,
  pushProfile,
  refreshUser,
} from "../../../lib/mock-auth";

const menuItems = [
  { key: "console", label: "Консоль", icon: "grid" },
  { key: "orders", label: "Заказы", icon: "bag" },
  { key: "downloads", label: "Загрузки", icon: "cloud" },
  { key: "addresses", label: "Адреса", icon: "pin" },
  { key: "requisites", label: "Реквизиты", icon: "doc" },
  { key: "questionnaire", label: "Анкета", icon: "user-card" },
  { key: "profile", label: "Профиль", icon: "user" },
];

const orderFilters = ["Все заказы", "Новый", "В обработке", "Отправлен", "Доставлен", "Отменен"];
const downloadFilters = ["Все файлы", "Чертежи", "Спецификации", "Тех. задания", "Другое"];

function AccountIcon({ name }) {
  const stroke = "#5a6687";

  const icons = {
    grid: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="4" width="6" height="6" rx="1.5" />
        <rect x="14" y="4" width="6" height="6" rx="1.5" />
        <rect x="4" y="14" width="6" height="6" rx="1.5" />
        <rect x="14" y="14" width="6" height="6" rx="1.5" />
      </svg>
    ),
    bag: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 9h12l-1 11H7L6 9Z" />
        <path d="M9 10V7a3 3 0 1 1 6 0v3" />
      </svg>
    ),
    cloud: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 18a4 4 0 1 1 .6-7.95A5 5 0 0 1 18 11a3.5 3.5 0 1 1 0 7H8Z" />
        <path d="M12 10v7" />
        <path d="m9.5 14 2.5 3 2.5-3" />
      </svg>
    ),
    pin: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21s6-5.33 6-11a6 6 0 1 0-12 0c0 5.67 6 11 6 11Z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
    ),
    doc: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 3h7l4 4v14H7V3Z" />
        <path d="M14 3v5h5" />
        <path d="M10 13h5" />
        <path d="M10 17h5" />
      </svg>
    ),
    "user-card": (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="8" r="3" />
        <path d="M6 20a6 6 0 0 1 12 0" />
        <path d="M4 4h3" />
      </svg>
    ),
    user: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20a7 7 0 0 1 14 0" />
      </svg>
    ),
    exit: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M10 17 15 12 10 7" />
        <path d="M15 12H4" />
        <path d="M12 4h6v16h-6" />
      </svg>
    ),
    support: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12a7 7 0 1 1 14 0" />
        <rect x="4" y="11" width="3" height="6" rx="1.5" />
        <rect x="17" y="11" width="3" height="6" rx="1.5" />
        <path d="M12 19c0 1.1-.9 2-2 2" />
      </svg>
    ),
    plus: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </svg>
    ),
    download: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 4v10" />
        <path d="m8 10 4 4 4-4" />
        <path d="M5 19h14" />
      </svg>
    ),
    eye: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
        <circle cx="12" cy="12" r="2.5" />
      </svg>
    ),
  };

  return (
    <span className={`account-v2-icon account-v2-icon--${name}`}>
      {icons[name]}
      <style jsx>{`
        svg {
          width: 24px;
          height: 24px;
          fill: none;
          stroke: ${stroke};
          strokeWidth: 1.8;
          strokeLinecap: round;
          strokeLinejoin: round;
        }
      `}</style>
    </span>
  );
}

function EmptyState({ title, text, actionLabel, onAction }) {
  return (
    <div className="account-v2-empty">
      <div className="account-v2-empty__icon">
        <AccountIcon name="doc" />
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
      {actionLabel ? (
        <button type="button" className="primary-button" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export default function AccountPage() {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [downloads, setDownloads] = useState([]);
  const [activeTab, setActiveTab] = useState("console");
  const [orderFilter, setOrderFilter] = useState("Все заказы");
  const [downloadFilter, setDownloadFilter] = useState("Все файлы");
  const [orderSearch, setOrderSearch] = useState("");
  const [downloadSearch, setDownloadSearch] = useState("");

  useEffect(() => {
    const syncState = () => {
      const storedUser = getStoredUser();
      if (!storedUser) {
        router.replace("/my-account/login");
        return;
      }

      setUser(storedUser);
      setProfile(getStoredProfile());
      setOrders(getStoredOrders());
      setDownloads(getStoredDownloads());
    };

    const updateTabFromHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (menuItems.some((item) => item.key === hash)) {
        setActiveTab(hash);
      }
    };

    syncState();
    updateTabFromHash();

    // Re-validate the session and pull server copies of profile/orders.
    (async () => {
      const serverUser = await refreshUser();
      if (!serverUser) {
        router.replace("/my-account/login");
        return;
      }
      const [serverProfile, serverOrders] = await Promise.all([pullProfile(), pullOrders()]);
      if (serverProfile) {
        saveStoredProfile({ ...getStoredProfile(), ...serverProfile });
      }
      if (serverOrders && serverOrders.length) {
        const local = getStoredOrders();
        const known = new Set(local.map((order) => order.id));
        const merged = [...serverOrders.filter((order) => !known.has(order.id)), ...local];
        saveStoredOrders(merged);
      }
      syncState();
    })();

    window.addEventListener("hashchange", updateTabFromHash);
    window.addEventListener("dpt-auth-change", syncState);
    window.addEventListener("dpt-account-profile-change", syncState);
    window.addEventListener("dpt-account-downloads-change", syncState);
    window.addEventListener("dpt-account-orders-change", syncState);

    return () => {
      window.removeEventListener("hashchange", updateTabFromHash);
      window.removeEventListener("dpt-auth-change", syncState);
      window.removeEventListener("dpt-account-profile-change", syncState);
      window.removeEventListener("dpt-account-downloads-change", syncState);
      window.removeEventListener("dpt-account-orders-change", syncState);
    };
  }, [router]);

  const greeting = useMemo(() => {
    if (!user) return "Здравствуйте!";
    const name = profile?.displayName || profile?.fullName || user.name || user.login || "Пользователь";
    return `Здравствуйте, ${name}!`;
  }, [profile, user]);

  const breadcrumbTitle = useMemo(() => {
    const current = menuItems.find((item) => item.key === activeTab);
    return current?.label || "Личный кабинет";
  }, [activeTab]);

  const derivedAddresses = useMemo(() => (profile ? getDerivedAddresses(profile) : []), [profile]);
  const derivedRequisites = useMemo(() => (profile ? getDerivedRequisites(profile) : {}), [profile]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const statusOk = orderFilter === "Все заказы" ? true : order.status === orderFilter;
      const searchOk = orderSearch
        ? `${order.id} ${order.delivery} ${order.payment}`.toLowerCase().includes(orderSearch.toLowerCase())
        : true;
      return statusOk && searchOk;
    });
  }, [orderFilter, orderSearch, orders]);

  const filteredDownloads = useMemo(() => {
    return downloads.filter((entry) => {
      const categoryOk = downloadFilter === "Все файлы" ? true : entry.category === downloadFilter;
      const searchOk = downloadSearch
        ? entry.name.toLowerCase().includes(downloadSearch.toLowerCase())
        : true;
      return categoryOk && searchOk;
    });
  }, [downloadFilter, downloadSearch, downloads]);

  const metrics = useMemo(
    () => [
      { label: "Заказы", value: orders.length, note: orders.length ? "Все заказы" : "Пока без заказов", tone: "orders" },
      { label: "Загрузки", value: downloads.length, note: downloads.length ? "Ваши документы" : "Нет файлов", tone: "downloads" },
      {
        label: "Адреса",
        value: derivedAddresses.length,
        note: derivedAddresses.length ? "Заполненные адреса" : "Нет адресов",
        tone: "address",
      },
      {
        label: "Аккаунт",
        value: profile?.accountType || "Активен",
        note: user?.email || "Статус аккаунта",
        tone: "account",
      },
    ],
    [derivedAddresses.length, downloads.length, orders.length, profile?.accountType, user?.email],
  );

  if (!user || !profile) return null;

  const setTab = (tab) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      window.history.replaceState({}, "", `/my-account#${tab}`);
    }
  };

  const handleLogout = () => {
    logoutUser();
    window.dispatchEvent(new CustomEvent("dpt-auth-change", { detail: null }));
    router.push("/my-account/login");
  };

  const updateProfile = (patch) => {
    const next = saveStoredProfile({ ...profile, ...patch });
    setProfile(next);
    setUser(getStoredUser());
    pushProfile(next);
  };

  const questionnaireFields = [
    ["fullName", "ФИО *"],
    ["phone", "Номер телефона *"],
    ["email", "E-mail *"],
    ["position", "Должность"],
    ["birthDate", "Дата рождения"],
    ["gender", "Пол"],
    ["companyName", "Название организации *"],
    ["legalAddress", "Юридический адрес *"],
    ["inn", "ИНН"],
    ["companyPhone", "Телефон компании"],
    ["kpp", "КПП"],
    ["site", "Сайт"],
    ["ogrn", "ОГРН"],
    ["okpo", "ОКПО"],
    ["postalAddress", "Почтовый адрес"],
    ["shippingAddress", "Адрес доставки"],
    ["billingAddress", "Адрес выставления счета"],
    ["taxSystem", "Система налогообложения"],
    ["vatStatus", "Статус плательщика НДС"],
    ["bankName", "Банк"],
    ["bik", "БИК"],
    ["accountNumber", "Расчетный счет"],
    ["correspondentAccount", "Корреспондентский счет"],
    ["paymentPurpose", "Назначение платежа"],
  ];

  const accountName =
    profile.displayName || profile.fullName || user.name || user.login || "Пользователь";

  const renderSidebar = () => (
    <aside className="account-v2-sidebar">
      <div className="account-v2-sidebar__panel">
        <div className="account-v2-sidebar__head">
          <Link href="/" className="account-v2-sidebar__logo">
            <strong>D&amp;P Tools</strong>
            <small>инструмент для производства</small>
          </Link>
          <h2>Личный кабинет</h2>
        </div>
        <div className="account-v2-sidebar__menu">
          {menuItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={activeTab === item.key ? "is-active" : ""}
              onClick={() => setTab(item.key)}
            >
              <AccountIcon name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
          <button type="button" onClick={handleLogout}>
            <AccountIcon name="exit" />
            <span>Выйти</span>
          </button>
        </div>
      </div>

      <div className="account-v2-sidebar__help">
        <div className="account-v2-sidebar__help-badge">
          <AccountIcon name="support" />
        </div>
        <h3>Нужна помощь?</h3>
        <p>Свяжитесь с нами удобным способом, если нужно подобрать инструмент или оформить заказ.</p>
        <a href="https://wa.me/79630844786" target="_blank" rel="noopener noreferrer">
          WhatsApp
        </a>
        <a href="https://t.me/DPT_04" target="_blank" rel="noopener noreferrer">
          Telegram
        </a>
        <a href="tel:+79630844786">+7-963-084-47-86</a>
        <a href="mailto:info@dpt-ural.ru">info@dpt-ural.ru</a>
      </div>
    </aside>
  );

  const renderConsole = () => (
    <div className="account-v2-content">
      <section className="account-v2-hero">
        <div className="account-v2-hero__copy">
          <h1>{greeting}</h1>
          <p>
            Здесь вы можете просматривать заказы, хранить документы, обновлять реквизиты
            компании и поддерживать профиль в актуальном состоянии.
          </p>
          <div className="account-v2-hero__actions">
            <button type="button" className="primary-button" onClick={() => setTab("orders")}>
              Перейти к заказам
            </button>
            <button type="button" className="home-link-button" onClick={handleLogout}>
              Выйти из аккаунта
            </button>
          </div>
        </div>
        <div className="account-v2-hero__visual">
          <img src="/images/home/osnastka.png" alt="Промышленная оснастка" />
        </div>
      </section>

      <section className="account-v2-metrics">
        {metrics.map((metric) => (
          <article key={metric.label} className={`account-v2-metric account-v2-metric--${metric.tone}`}>
            <span className="account-v2-metric__mark" />
            <div>
              <small>{metric.label}</small>
              <strong>{metric.value}</strong>
              <p>{metric.note}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="account-v2-dashboard">
        <article className="account-v2-card">
          <div className="account-v2-card__head">
            <h3>Последние заказы</h3>
            <button type="button" onClick={() => setTab("orders")}>
              Все заказы
            </button>
          </div>
          {orders.length ? (
            <div className="account-v2-order-compact">
              {orders.slice(0, 4).map((order) => (
                <div key={order.id} className="account-v2-order-compact__row">
                  <div>
                    <strong>{order.id}</strong>
                    <span>{formatDate(order.date, true)}</span>
                  </div>
                  <span className={`account-v2-pill account-v2-pill--${slugify(order.status)}`}>{order.status}</span>
                  <strong>{formatPrice(order.total)}</strong>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="У вас пока нет заказов"
              text="Когда появятся реальные заказы, они отобразятся здесь автоматически."
              actionLabel="Перейти в каталог"
              onAction={() => router.push("/catalog")}
            />
          )}
        </article>

        <div className="account-v2-sidegrid">
          <article className="account-v2-card">
            <h3>Быстрые действия</h3>
            <div className="account-v2-quick-grid">
              <button type="button" onClick={() => router.push("/catalog")}>Подобрать инструмент</button>
              <button type="button" onClick={() => setTab("downloads")}>Мои документы</button>
              <button type="button" onClick={() => setTab("requisites")}>Реквизиты</button>
              <button type="button" onClick={() => setTab("questionnaire")}>Обновить анкету</button>
            </div>
          </article>

          <article className="account-v2-card">
            <h3>Статус аккаунта</h3>
            <div className="account-v2-stat-list">
              <div>
                <span>E-mail</span>
                <strong>{profile.email || "—"}</strong>
              </div>
              <div>
                <span>Телефон</span>
                <strong>{profile.phone || "—"}</strong>
              </div>
              <div>
                <span>Тип аккаунта</span>
                <strong>{profile.accountType || "Юридическое лицо"}</strong>
              </div>
              <div>
                <span>Дата регистрации</span>
                <strong>{formatDate(user.registeredAt)}</strong>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );

  const renderOrders = () => (
    <div className="account-v2-content">
      <section className="account-v2-section-card">
        <div className="account-v2-section-head">
          <div>
            <h1>Заказы</h1>
            <p>Здесь отображаются только реальные заказы пользователя. Если заказов нет, раздел остается пустым.</p>
          </div>
          <div className="account-v2-toolbar">
            <input
              type="search"
              placeholder="Поиск по заказам"
              value={orderSearch}
              onChange={(event) => setOrderSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="account-v2-tabs">
          {orderFilters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={orderFilter === filter ? "is-active" : ""}
              onClick={() => setOrderFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {filteredOrders.length ? (
          <div className="account-v2-table-wrap">
            <div className="account-v2-table account-v2-table--orders">
              <div className="account-v2-table__head">
                <span>Заказ</span>
                <span>Дата</span>
                <span>Статус</span>
                <span>Сумма</span>
                <span>Оплата</span>
                <span>Доставка</span>
                <span>Действия</span>
              </div>
              {filteredOrders.map((order) => (
                <div key={order.id} className="account-v2-table__row">
                  <div>
                    <strong>{order.id}</strong>
                    <small>{order.itemsCount ? `${order.itemsCount} поз.` : "Без позиций"}</small>
                  </div>
                  <div>{formatDate(order.date, true)}</div>
                  <div>
                    <span className={`account-v2-pill account-v2-pill--${slugify(order.status)}`}>{order.status}</span>
                  </div>
                  <div>{formatPrice(order.total)}</div>
                  <div>{order.payment || "—"}</div>
                  <div>{order.delivery || "—"}</div>
                  <div>
                    <button type="button" className="account-v2-inline-button">
                      <AccountIcon name="eye" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <EmptyState
            title="Заказов пока нет"
            text="В этом разделе появятся только настоящие оформленные заказы."
            actionLabel="Перейти в каталог"
            onAction={() => router.push("/catalog")}
          />
        )}
      </section>
    </div>
  );

  const renderDownloads = () => (
    <div className="account-v2-content">
      <section className="account-v2-section-card">
        <div className="account-v2-section-head">
          <div>
            <h1>Загрузки</h1>
            <p>Здесь отображаются только реально загруженные файлы пользователя.</p>
          </div>
          <div className="account-v2-toolbar">
            <button type="button" className="primary-button" onClick={() => fileInputRef.current?.click()}>
              Загрузить файл
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              hidden
              onChange={(event) => {
                const files = Array.from(event.target.files || []);
                if (!files.length) return;
                const next = addStoredDownloads(files, "Другое");
                setDownloads(next);
                event.target.value = "";
              }}
            />
            <input
              type="search"
              placeholder="Поиск по файлам"
              value={downloadSearch}
              onChange={(event) => setDownloadSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="account-v2-tabs">
          {downloadFilters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={downloadFilter === filter ? "is-active" : ""}
              onClick={() => setDownloadFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {filteredDownloads.length ? (
          <div className="account-v2-table-wrap">
            <div className="account-v2-table account-v2-table--downloads">
              <div className="account-v2-table__head">
                <span>Название файла</span>
                <span>Категория</span>
                <span>Размер</span>
                <span>Дата загрузки</span>
                <span>Действия</span>
              </div>
              {filteredDownloads.map((entry) => (
                <div key={entry.id} className="account-v2-table__row">
                  <div className="account-v2-file-row">
                    <span className="account-v2-file-ext">{entry.extension}</span>
                    <div>
                      <strong>{entry.name}</strong>
                    </div>
                  </div>
                  <div>{entry.category}</div>
                  <div>{formatFileSize(entry.size)}</div>
                  <div>{formatDate(entry.uploadedAt, true)}</div>
                  <div className="account-v2-file-actions">
                    <button type="button" className="account-v2-inline-button">
                      <AccountIcon name="download" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <EmptyState
            title="Пока нет загруженных файлов"
            text="Файлы появятся здесь после реальной загрузки пользователем."
            actionLabel="Загрузить первый файл"
            onAction={() => fileInputRef.current?.click()}
          />
        )}
      </section>
    </div>
  );

  const renderAddresses = () => (
    <div className="account-v2-content">
      <section className="account-v2-section-card">
        <div className="account-v2-section-head">
          <div>
            <h1>Адреса</h1>
            <p>Адреса автоматически подтягиваются из анкеты. Если данных нет, останутся пустые карточки.</p>
          </div>
          <button type="button" className="primary-button" onClick={() => setTab("questionnaire")}>
            Обновить анкету
          </button>
        </div>

        {derivedAddresses.length ? (
          <div className="account-v2-address-grid">
            {derivedAddresses.map((entry) => (
              <article key={entry.id} className="account-v2-address-card">
                <span className="account-v2-tag">{entry.badge}</span>
                <h3>{entry.title}</h3>
                <p>{entry.address}</p>
                <strong>{entry.person}</strong>
                <span>{entry.phone}</span>
              </article>
            ))}
          </div>
        ) : (
          <div className="account-v2-address-grid">
            {[1, 2].map((slot) => (
              <article key={slot} className="account-v2-address-card account-v2-address-card--empty">
                <h3>Адрес не заполнен</h3>
                <p>Заполните юридический, почтовый или адрес доставки в анкете, и карточка появится автоматически.</p>
                <button type="button" className="home-link-button" onClick={() => setTab("questionnaire")}>
                  Перейти к анкете
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );

  const renderRequisites = () => (
    <div className="account-v2-content">
      <section className="account-v2-section-card">
        <div className="account-v2-section-head">
          <div>
            <h1>Реквизиты</h1>
            <p>Реквизиты компании формируются на основе анкеты пользователя.</p>
          </div>
          <button
            type="button"
            className="home-link-button"
            onClick={() => {
              const text = [
                `Компания: ${derivedRequisites.companyName || "—"}`,
                `ИНН: ${derivedRequisites.inn || "—"}`,
                `КПП: ${derivedRequisites.kpp || "—"}`,
                `ОГРН: ${derivedRequisites.ogrn || "—"}`,
                `Банк: ${derivedRequisites.bankName || "—"}`,
                `Расчетный счет: ${derivedRequisites.accountNumber || "—"}`,
                `БИК: ${derivedRequisites.bik || "—"}`,
                `Корр. счет: ${derivedRequisites.correspondentAccount || "—"}`,
              ].join("\n");
              const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
              const link = document.createElement("a");
              link.href = URL.createObjectURL(blob);
              link.download = "rekvizity-dpt.txt";
              link.click();
            }}
          >
            Скачать реквизиты
          </button>
        </div>

        <div className="account-v2-requisites-grid">
          <article className="account-v2-requisites-card">
            <h3>Основная информация</h3>
            <div className="account-v2-definition-grid">
              <div><span>Полное наименование</span><strong>{derivedRequisites.companyName || "—"}</strong></div>
              <div><span>Краткое наименование</span><strong>{derivedRequisites.companyShortName || "—"}</strong></div>
              <div><span>ИНН</span><strong>{derivedRequisites.inn || "—"}</strong></div>
              <div><span>КПП</span><strong>{derivedRequisites.kpp || "—"}</strong></div>
              <div><span>ОГРН</span><strong>{derivedRequisites.ogrn || "—"}</strong></div>
              <div><span>ОКПО</span><strong>{derivedRequisites.okpo || "—"}</strong></div>
              <div><span>Система налогообложения</span><strong>{derivedRequisites.taxSystem || "—"}</strong></div>
              <div><span>Статус НДС</span><strong>{derivedRequisites.vatStatus || "—"}</strong></div>
            </div>
          </article>

          <article className="account-v2-requisites-card">
            <h3>Контакты и адреса</h3>
            <div className="account-v2-definition-grid">
              <div><span>Юридический адрес</span><strong>{derivedRequisites.legalAddress || "—"}</strong></div>
              <div><span>Почтовый адрес</span><strong>{derivedRequisites.postalAddress || "—"}</strong></div>
              <div><span>Телефон</span><strong>{derivedRequisites.companyPhone || "—"}</strong></div>
              <div><span>E-mail</span><strong>{derivedRequisites.email || "—"}</strong></div>
              <div><span>Сайт</span><strong>{derivedRequisites.site || "—"}</strong></div>
            </div>
          </article>

          <article className="account-v2-requisites-card">
            <h3>Банковские реквизиты</h3>
            <div className="account-v2-definition-grid">
              <div><span>Банк</span><strong>{derivedRequisites.bankName || "—"}</strong></div>
              <div><span>БИК</span><strong>{derivedRequisites.bik || "—"}</strong></div>
              <div><span>Расчетный счет</span><strong>{derivedRequisites.accountNumber || "—"}</strong></div>
              <div><span>Корреспондентский счет</span><strong>{derivedRequisites.correspondentAccount || "—"}</strong></div>
              <div><span>Назначение платежа</span><strong>{derivedRequisites.paymentPurpose || "—"}</strong></div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );

  const renderQuestionnaire = () => (
    <div className="account-v2-content">
      <section className="account-v2-section-card">
        <div className="account-v2-section-head">
          <div>
            <h1>Анкета</h1>
            <p>Все данные из анкеты автоматически используются в адресах, реквизитах и профиле.</p>
          </div>
          <button type="button" className="home-link-button" onClick={() => updateProfile(profile)}>
            Сохранить изменения
          </button>
        </div>

        <div className="account-v2-form-stack">
          <article className="account-v2-form-card">
            <h3>Личные данные</h3>
            <div className="account-v2-form-grid">
              {questionnaireFields.slice(0, 6).map(([key, label]) =>
                key === "gender" ? (
                  <label key={key}>
                    <span>{label}</span>
                    <select value={profile[key] || ""} onChange={(event) => updateProfile({ [key]: event.target.value })}>
                      <option value="Не указан">Не указан</option>
                      <option value="Мужской">Мужской</option>
                      <option value="Женский">Женский</option>
                    </select>
                  </label>
                ) : (
                  <label key={key}>
                    <span>{label}</span>
                    <input
                      type={key === "email" ? "email" : key === "birthDate" ? "date" : "text"}
                      value={profile[key] || ""}
                      onChange={(event) => updateProfile({ [key]: event.target.value })}
                    />
                  </label>
                ),
              )}
            </div>
          </article>

          <article className="account-v2-form-card">
            <h3>Информация о компании</h3>
            <div className="account-v2-form-grid">
              {questionnaireFields.slice(6).map(([key, label]) => (
                <label key={key} className={key === "paymentPurpose" ? "account-v2-form-grid__wide" : ""}>
                  <span>{label}</span>
                  <input
                    type="text"
                    value={profile[key] || ""}
                    onChange={(event) => updateProfile({ [key]: event.target.value })}
                  />
                </label>
              ))}
            </div>
          </article>

          <article className="account-v2-form-card">
            <h3>Дополнительная информация</h3>
            <label className="account-v2-form-area">
              <span>Комментарий</span>
              <textarea
                rows={5}
                value={profile.comment || ""}
                onChange={(event) => updateProfile({ comment: event.target.value })}
                placeholder="Введите дополнительную информацию о компании или пожелания по заказам..."
              />
            </label>
          </article>
        </div>
      </section>
    </div>
  );

  const renderProfile = () => (
    <div className="account-v2-content">
      <section className="account-v2-section-card">
        <div className="account-v2-section-head">
          <div>
            <h1>Профиль</h1>
            <p>Управляйте личной информацией и настройками аккаунта.</p>
          </div>
          <button type="button" className="home-link-button">Изменить пароль</button>
        </div>

        <div className="account-v2-profile-grid">
          <article className="account-v2-form-card">
            <h3>Личные данные</h3>
            <div className="account-v2-form-grid account-v2-form-grid--single">
              <label>
                <span>Отображаемое имя</span>
                <input
                  type="text"
                  value={profile.displayName || ""}
                  onChange={(event) => updateProfile({ displayName: event.target.value })}
                />
              </label>
              <label>
                <span>E-mail</span>
                <input
                  type="email"
                  value={profile.email || ""}
                  onChange={(event) => updateProfile({ email: event.target.value })}
                />
              </label>
              <label>
                <span>Номер телефона</span>
                <input
                  type="text"
                  value={profile.phone || ""}
                  onChange={(event) => updateProfile({ phone: event.target.value })}
                />
              </label>
              <label>
                <span>Тип аккаунта</span>
                <select value={profile.accountType || ""} onChange={(event) => updateProfile({ accountType: event.target.value })}>
                  <option value="Юридическое лицо">Юридическое лицо</option>
                  <option value="Физическое лицо">Физическое лицо</option>
                  <option value="ИП">ИП</option>
                </select>
              </label>
              <button type="button" className="primary-button" onClick={() => updateProfile(profile)}>
                Сохранить изменения
              </button>
            </div>
          </article>

          <article className="account-v2-form-card">
            <h3>Безопасность</h3>
            <div className="account-v2-security">
              <div className="account-v2-security__item">
                <div>
                  <strong>Пароль</strong>
                  <span>••••••••••••</span>
                </div>
                <button type="button" className="home-link-button">Изменить</button>
              </div>
              <div className="account-v2-security__item">
                <div>
                  <strong>Двухфакторная аутентификация</strong>
                  <span>Дополнительная защита входа в аккаунт.</span>
                </div>
                <label className="account-v2-switch">
                  <input
                    type="checkbox"
                    checked={Boolean(profile.twoFactorEnabled)}
                    onChange={(event) => updateProfile({ twoFactorEnabled: event.target.checked })}
                  />
                  <span />
                </label>
              </div>
            </div>
          </article>

          <article className="account-v2-form-card account-v2-form-card--full">
            <h3>Подписки и уведомления</h3>
            <div className="account-v2-settings-list">
              {[
                ["Email уведомления", "Получать уведомления о статусе заказов и акциях.", "notificationsEmail"],
                ["SMS уведомления", "Получать SMS о статусе заказов.", "notificationsSms"],
                ["Рассылки и новости", "Получать новости и специальные предложения.", "notificationsNews"],
              ].map(([title, text, key]) => (
                <div key={key} className="account-v2-settings-list__item">
                  <div>
                    <strong>{title}</strong>
                    <span>{text}</span>
                  </div>
                  <label className="account-v2-switch">
                    <input
                      type="checkbox"
                      checked={Boolean(profile[key])}
                      onChange={(event) => updateProfile({ [key]: event.target.checked })}
                    />
                    <span />
                  </label>
                </div>
              ))}
            </div>
          </article>

          <article className="account-v2-form-card account-v2-form-card--full">
            <h3>Информация об аккаунте</h3>
            <div className="account-v2-definition-grid account-v2-definition-grid--compact">
              <div><span>Дата регистрации</span><strong>{formatDate(user.registeredAt)}</strong></div>
              <div><span>Последний вход</span><strong>{formatDate(user.lastLoginAt, true)}</strong></div>
              <div><span>Статус аккаунта</span><strong>Активен</strong></div>
              <div><span>Логин</span><strong>{user.login || "—"}</strong></div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );

  const renderActiveTab = () => {
    switch (activeTab) {
      case "orders":
        return renderOrders();
      case "downloads":
        return renderDownloads();
      case "addresses":
        return renderAddresses();
      case "requisites":
        return renderRequisites();
      case "questionnaire":
        return renderQuestionnaire();
      case "profile":
        return renderProfile();
      default:
        return renderConsole();
    }
  };

  return (
    <div className="page-wrap account-v2-page">
      <div className="account-v2-breadcrumbs">
        <Link href="/">Главная</Link>
        <span>›</span>
        <span>Личный кабинет</span>
        {activeTab !== "console" ? (
          <>
            <span>›</span>
            <span>{breadcrumbTitle}</span>
          </>
        ) : null}
      </div>

      <section className="account-v2-layout">
        {renderSidebar()}
        {renderActiveTab()}
      </section>
    </div>
  );
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replaceAll(" ", "-")
    .replaceAll("ё", "е")
    .replaceAll("й", "i")
    .replace(/[^\w-]+/g, "");
}
