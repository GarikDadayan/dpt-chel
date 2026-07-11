"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getCartCount, getStoredCart } from "../lib/cart";
import { getStoredUser } from "../lib/mock-auth";

const menu = [
  { href: "/", label: "Главная" },
  { href: "/promotions", label: "Акции" },
  { href: "/brands", label: "Бренды" },
  { href: "/terms", label: "Условия заказа" },
  { href: "/contacts", label: "Контакты" },
  { href: "/blog", label: "Блог" },
  { href: "/about", label: "О компании" },
  { href: "/support", label: "Помощь и поддержка" },
];

const mobileCatalogLinks = [
  { href: "/catalog", label: "Весь каталог" },
  { href: "/catalog?category=tochenie", label: "Точение" },
  { href: "/catalog?category=obrabotka-otverstiy", label: "Обработка отверстий" },
  { href: "/catalog?category=frezerovanie", label: "Фрезерование" },
  { href: "/catalog?category=osnastka-dlya-stankov", label: "Оснастка для станков" },
  { href: "/catalog?category=spetsialnyy-instrument", label: "Специальный инструмент" },
];

const mobileBottomNav = [
  { href: "/", label: "Главная", icon: "/images/mobile-home/nav-home.png" },
  { href: "/catalog", label: "Каталог", icon: "/images/mobile-home/nav-catalog.png" },
  { href: "/brands", label: "Бренды", icon: "/images/mobile-home/nav-brands.png" },
  { href: "/favorites", label: "Избранное", icon: "/images/mobile-home/nav-favorites.png" },
  { href: "/my-account", label: "Профиль", icon: "/images/mobile-home/nav-profile.png" },
];

const footerBenefits = [
  { key: "guarantee", title: "Гарантия качества", text: "Только оригинальный инструмент" },
  { key: "delivery", title: "Быстрая доставка", text: "Доставляем по всей России" },
  { key: "prices", title: "Выгодные цены", text: "Лучшие предложения для клиентов" },
  { key: "support", title: "Техподдержка", text: "Консультация и подбор инструмента" },
];

const footerIcons = {
  guarantee: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="9" r="5" />
      <path d="M8.6 13.2 7 21l5-2.8L17 21l-1.6-7.8" />
      <path d="M12 7v2l1.4 1" />
    </svg>
  ),
  delivery: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 6.5h11v9h-11z" />
      <path d="M13.5 9.5H17l3 3v3h-6.5z" />
      <circle cx="6.5" cy="17.5" r="1.7" />
      <circle cx="17" cy="17.5" r="1.7" />
    </svg>
  ),
  prices: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 12.5 12.5 20l-8-8V4.5H12z" />
      <circle cx="15.5" cy="8.5" r="1.3" />
    </svg>
  ),
  support: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
      <path d="M4.5 13.5h2.5v5.5H5.5a1 1 0 0 1-1-1z" />
      <path d="M19.5 13.5H17v5.5h1.5a1 1 0 0 0 1-1z" />
      <path d="M19 19a4 4 0 0 1-4 3h-2" />
    </svg>
  ),
};

export default function SiteChrome({ children }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const hideMobileBottomNav =
    pathname === "/my-account" ||
    pathname.startsWith("/my-account/") ||
    pathname === "/cart" ||
    pathname.startsWith("/cart/") ||
    pathname === "/checkout" ||
    pathname.startsWith("/checkout/");
  const [query, setQuery] = useState("");
  const [accountLabel, setAccountLabel] = useState("Войти");
  const [cartCount, setCartCount] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const searchHref = useMemo(
    () => (query.trim() ? `/catalog?search=${encodeURIComponent(query.trim())}` : "/catalog"),
    [query]
  );

  useEffect(() => {
    const syncUser = () => {
      const user = getStoredUser();
      setAccountLabel(user ? "Кабинет" : "Войти");
    };

    syncUser();
    window.addEventListener("dpt-auth-change", syncUser);
    return () => window.removeEventListener("dpt-auth-change", syncUser);
  }, []);

  useEffect(() => {
    const syncCart = () => {
      setCartCount(getCartCount(getStoredCart()));
    };

    syncCart();
    window.addEventListener("dpt-cart-change", syncCart);
    return () => window.removeEventListener("dpt-cart-change", syncCart);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (typeof document === "undefined") return undefined;

    const previous = document.body.style.overflow;
    document.body.style.overflow = drawerOpen ? "hidden" : previous;

    return () => {
      document.body.style.overflow = previous;
    };
  }, [drawerOpen]);

  return (
    <div className={`site-shell ${isHome ? "site-shell--home" : ""}`}>
      <header className="site-header">
        <div className={`site-header__mobile ${isHome ? "site-header__mobile--home" : ""}`}>
          <div className="site-header__mobile-top">
            <button
              type="button"
              className="site-mobile-toggle"
              aria-label="Открыть меню"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
            >
              <span />
              <span />
              <span />
            </button>
            <Link href="/" className="site-logo">
                <span className="site-logo__text">
                <strong>D&amp;P Tools</strong>
                <small>инструмент для производства</small>
              </span>
            </Link>
            <div className="site-header__mobile-actions">
              {isHome ? (
                <Link href="/catalog" className="site-action-link site-action-link--mobile" aria-label="Поиск по каталогу">
                  <span className="site-action-link__icon">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                      <path d="M16 16 21 21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </span>
                </Link>
              ) : null}
              <Link href="/my-account" className="site-action-link site-action-link--mobile" aria-label={accountLabel}>
                <span className="site-action-link__icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="8" r="3.8" fill="none" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M5 20c.8-3.8 3.2-5.8 7-5.8s6.2 2 7 5.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </span>
              </Link>
              <Link href="/cart" className="site-action-link site-action-link--mobile" aria-label="Корзина">
                <span className="site-action-link__icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="9" cy="19" r="1.6" fill="currentColor" />
                    <circle cx="18" cy="19" r="1.6" fill="currentColor" />
                    <path d="M3 4h2l1.8 9.2a1 1 0 0 0 1 .8h9.4a1 1 0 0 0 1-.8L20 8H7.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {cartCount > 0 ? <small className="site-action-link__badge">{cartCount}</small> : null}
                </span>
              </Link>
            </div>
          </div>
          {!isHome ? (
            <div className="site-header__mobile-search">
              <Link href="/catalog" className="catalog-button catalog-button--mobile">
                <span className="catalog-button__icon">≡</span>
                <span>Каталог</span>
              </Link>
              <div className="site-search">
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Поиск по каталогу..."
                />
                <Link href={searchHref} className="site-search__submit" aria-label="Искать">
                  ⌕
                </Link>
              </div>
            </div>
          ) : null}
        </div>
        <div className="site-header__top">
          <div>Поставка металлорежущего инструмента и оснастки для ЧПУ и универсальных станков</div>
          <div className="site-header__meta">
            <a href="https://wa.me/79630844786">WhatsApp</a>
            <a href="https://t.me/DPT_04">Telegram</a>
            <span>info@dpt-ural.ru</span>
            <span>+7-963-084-47-86</span>
          </div>
        </div>
        <div className="site-header__main">
          <Link href="/" className="site-logo">
            <span className="site-logo__text">
              <strong>D&amp;P Tools</strong>
              <small>инструмент для производства</small>
            </span>
          </Link>
          <Link href="/catalog" className="catalog-button">
            <span className="catalog-button__icon">≡</span>
            <span>Каталог</span>
          </Link>
          <div className="site-search">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Поиск по каталогу..."
            />
            <Link href={searchHref} className="site-search__submit">
              ⌕
            </Link>
          </div>
          <div className="site-header__actions">
            <Link href="/my-account" className="site-action-link">
              <span className="site-action-link__icon">◌</span>
              <span>{accountLabel}</span>
            </Link>
            <Link href="/cart" className="site-action-link">
              <span className="site-action-link__icon">
                🛒
                {cartCount > 0 ? <small className="site-action-link__badge">{cartCount}</small> : null}
              </span>
              <span>Корзина</span>
            </Link>
          </div>
        </div>
        <nav className="site-nav">
          {menu.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <button
        type="button"
        className={`site-drawer-backdrop ${drawerOpen ? "is-open" : ""}`}
        aria-hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
      />
      <aside className={`site-drawer ${drawerOpen ? "is-open" : ""}`} aria-hidden={!drawerOpen}>
        <div className="site-drawer__head">
          <strong>Навигация</strong>
          <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Закрыть меню">
            ×
          </button>
        </div>
        <div className="site-drawer__section">
          <span>Каталог</span>
          <div className="site-drawer__links">
            {mobileCatalogLinks.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="site-drawer__section">
          <span>Разделы сайта</span>
          <div className="site-drawer__links">
            {menu.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="site-drawer__contacts">
          <a href="tel:+79630844786">+7-963-084-47-86</a>
          <a href="mailto:info@dpt-ural.ru">info@dpt-ural.ru</a>
          <a href="https://wa.me/79630844786">WhatsApp</a>
          <a href="https://t.me/DPT_04">Telegram</a>
        </div>
      </aside>
      <main>{children}</main>
      {!hideMobileBottomNav ? (
        <nav className="site-mobile-bottom-nav" aria-label="Мобильная навигация">
          {mobileBottomNav.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`site-mobile-bottom-nav__item ${active ? "is-active" : ""}`}
                aria-label={item.label}
                title={item.label}
              >
                <span className="site-mobile-bottom-nav__icon">
                  <img src={item.icon} alt="" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </nav>
      ) : null}
      <footer className="site-footer">
        <div className="site-footer__credit">
          <span>Сайт собрал</span>
          <a
            href="https://t.me/gd_1602"
            target="_blank"
            rel="noopener noreferrer"
            className="site-footer__credit-tg"
            aria-label="Telegram разработчика @gd_1602"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
              <path d="M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm5.6 8.2-1.9 8.9c-.14.63-.52.78-1.05.49l-2.9-2.14-1.4 1.35c-.16.16-.29.29-.58.29l.2-2.95 5.37-4.85c.23-.2-.05-.32-.36-.12L8.3 13.02l-2.86-.9c-.62-.2-.63-.62.13-.92l11.18-4.31c.52-.19.97.12.8.9z" />
            </svg>
            <span>@gd_1602</span>
          </a>
        </div>
        <div className="site-footer__benefits">
          {footerBenefits.map((item) => (
            <div key={item.title} className="site-footer__benefit-card">
              <span className="site-footer__benefit-ico" aria-hidden="true">
                {footerIcons[item.key]}
              </span>
              <div className="site-footer__benefit-copy">
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="site-footer__grid">
          <div>
            <h3>D&amp;P Tools</h3>
            <p>
              Поставка металлорежущего инструмента и оснастки для ЧПУ и универсальных
              станков. Надёжные решения для металлообработки вашего производства.
            </p>
            <ul>
              <li><a href="tel:+79630844786">+7-963-084-47-86</a></li>
              <li><a href="mailto:info@dpt-ural.ru">info@dpt-ural.ru</a></li>
              <li><a href="https://wa.me/79630844786">WhatsApp</a></li>
              <li><a href="https://t.me/DPT_04">Telegram</a></li>
              <li>Россия, Челябинская обл, г.Челябинск, ул Косарева, д 75, офис 18</li>
            </ul>
            <ul className="site-footer__legal">
              <li><Link href="/privacy-policy">Политика конфиденциальности</Link></li>
              <li><Link href="/user-agreement">Пользовательское соглашение</Link></li>
            </ul>
          </div>
          <div>
            <h4>Каталог</h4>
            <ul>
              <li><Link href="/catalog">Каталог</Link></li>
              <li><Link href="/catalog?category=tochenie">Точение</Link></li>
              <li><Link href="/catalog?category=obrabotka-otverstiy">Обработка отверстий</Link></li>
              <li><Link href="/catalog?category=osnastka-dlya-stankov">Оснастка</Link></li>
            </ul>
          </div>
          <div>
            <h4>Покупателям</h4>
            <ul>
              <li><Link href="/promotions">Акции</Link></li>
              <li><Link href="/terms">Условия заказа</Link></li>
              <li><Link href="/support">Помощь и поддержка</Link></li>
              <li><Link href="/contacts">Контакты</Link></li>
            </ul>
          </div>
          <div>
            <h4>Компания</h4>
            <ul>
              <li><Link href="/about">О компании</Link></li>
              <li><Link href="/brands">Бренды</Link></li>
              <li><Link href="/blog">Блог</Link></li>
              <li><Link href="/contacts">Реквизиты и контакты</Link></li>
            </ul>
          </div>
        </div>
        <div className="site-footer__bottom">
          <span>© 2026 D&amp;P Tools · dptc.website</span>
        </div>
      </footer>
    </div>
  );
}
