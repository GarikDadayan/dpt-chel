import Link from "next/link";
import { getCatalogData } from "../lib/catalog-data";
import HomeHeroSlider from "../components/HomeHeroSlider";

const heroSlides = [
  {
    eyebrow: "Industrial supply / B2B",
    title: "Профессиональный инструмент для вашего производства",
    text: "Надёжные решения для металлообработки. Проверенное качество. Быстрая поставка.",
    image: "/images/home-hero.png",
    href: "/catalog",
    cta: "Перейти в каталог",
    alt: "Главный баннер D&P Tools",
  },
  {
    eyebrow: "Акции и спецпредложения",
    title: "Скидки и выгодные условия для производственных задач",
    text: "Следите за актуальными предложениями по инструменту, оснастке и комплектующим.",
    image: "/images/promotions/hero-main.jpg",
    href: "/promotions",
    cta: "Смотреть акции",
    alt: "Акции и спецпредложения",
  },
  {
    eyebrow: "Проверенные бренды",
    title: "Подбираем решения от ведущих производителей инструмента",
    text: "D&P Tools, Zeqyo, DaoQin и другие бренды для стабильной металлообработки.",
    image: "/images/brands/hero-right.png",
    href: "/brands",
    cta: "Открыть бренды",
    alt: "Страница брендов",
  },
  {
    eyebrow: "О компании",
    title: "Поставляем инструмент и оснастку для ЧПУ и универсальных станков",
    text: "Работаем с производством, снабжением и сервисными службами по всей России.",
    image: "/images/about/главня.png",
    href: "/about",
    cta: "О компании",
    alt: "О компании D&P Tools",
  },
  {
    eyebrow: "Помощь и поддержка",
    title: "Помогаем с подбором инструмента, заказом и документацией",
    text: "Поддержка по режимам резания, поставке, оплате и сервисным вопросам.",
    image: "/images/support/hero.png",
    href: "/support",
    cta: "Получить помощь",
    alt: "Помощь и поддержка",
  },
];

const categoryShowcase = {
  tochenie: {
    description: "Резцы, державки, пластины",
    image: "/images/home/tochenie.png",
  },
  "obrabotka-otverstiy": {
    description: "Сверла, расточка, развертки",
    image: "/images/home/obrabotka.png",
  },
  frezerovanie: {
    description: "Фрезы, головки, пластины",
    image: "/images/home/frezerovanie.png",
  },
  "osnastka-dlya-stankov": {
    description: "Патроны, оправки, цанги",
    image: "/images/home/osnastka.png",
  },
  "spetsialnyy-instrument": {
    description: "Нестандартные задачи",
    image: "/images/home/spec.png",
  },
};

const benefits = [
  { title: "Гарантия качества", text: "Только оригинальный инструмент", icon: "/images/home/benefit-guarantee.png" },
  { title: "Быстрая доставка", text: "Доставляем по всей России", icon: "/images/home/benefit-delivery.png" },
  { title: "Выгодные цены", text: "Лучшие предложения для клиентов", icon: "/images/home/benefit-prices.png" },
  { title: "Техподдержка", text: "Консультация и подбор инструмента", icon: "/images/home/benefit-support.png" },
  { title: "Удобные условия", text: "Гибкие условия оплаты и возврата", icon: "/images/home/benefit-terms.png" },
];

const mobileCategories = [
  { title: "Точение", image: "/images/mobile-home/category-tochenie.png", href: "/catalog?category=tochenie" },
  { title: "Фрезерование", image: "/images/mobile-home/category-frez.png", href: "/catalog?category=frezerovanie" },
  { title: "Сверление", image: "/images/mobile-home/category-sverl.png", href: "/catalog?category=obrabotka-otverstiy" },
  { title: "Оснастка", image: "/images/mobile-home/category-osnastka.png", href: "/catalog?category=osnastka-dlya-stankov" },
  { title: "Пластины", image: "/images/mobile-home/category-plastiny.png", href: "/catalog?search=%D0%BF%D0%BB%D0%B0%D1%81%D1%82%D0%B8%D0%BD%D1%8B" },
];

const categoryOrder = [
  "tochenie",
  "obrabotka-otverstiy",
  "frezerovanie",
  "osnastka-dlya-stankov",
  "spetsialnyy-instrument",
];

export default async function HomePage() {
  const data = getCatalogData({ pageSize: 6 });
  const topCategories = data.topCategories
    .filter((item) => categoryOrder.includes(item.slug))
    .sort((a, b) => categoryOrder.indexOf(a.slug) - categoryOrder.indexOf(b.slug))
    .slice(0, 5)
    .map((item) => ({
    ...item,
    description: categoryShowcase[item.slug]?.description || item.description,
    image: categoryShowcase[item.slug]?.image || item.image,
    }));
  const popularProducts = data.products.slice(0, 5);

  return (
    <div className="page-wrap home-page">
      <div className="home-desktop-sections">
        <HomeHeroSlider slides={heroSlides} />

        <section className="home-categories">
          {topCategories.map((item) => (
            <Link key={item.slug} href={`/catalog?category=${item.slug}`} className="home-category-card">
              <div className="home-category-card__copy">
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <span>Смотреть →</span>
              </div>
              <div className="home-category-card__image">
                <img src={item.image} alt={item.name} />
              </div>
            </Link>
          ))}
        </section>

        <section className="home-benefits">
          {benefits.map((item) => (
            <article key={item.title} className="home-benefit-card">
              <div className="home-benefit-card__icon">
                <img src={item.icon} alt="" aria-hidden="true" />
              </div>
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </section>

        <section className="home-showcase">
          <article className="home-help-card">
            <img
              className="home-help-card__bg"
              src="/images/promotions/discount-15.png"
              alt=""
              aria-hidden="true"
            />
            <div className="home-help-card__copy">
              <h2>Нужна помощь в подборе?</h2>
              <p>Наши специалисты помогут подобрать инструмент под ваши задачи</p>
              <Link href="/contacts" className="primary-button">
                Получить консультацию
              </Link>
            </div>
          </article>

          <article className="home-popular-card">
            <div className="home-popular-card__head">
              <h2>Популярные товары</h2>
              <Link href="/catalog" className="home-link-button">
                Смотреть все
              </Link>
            </div>
            <div className="home-popular-card__arrows">
              <button type="button" aria-label="Назад">‹</button>
              <button type="button" aria-label="Вперёд">›</button>
            </div>
            <div className="home-popular-card__grid">
              {popularProducts.map((item) => (
                <article key={item.slug} className="home-product-card">
                  <Link href={`/product/${item.slug}`} className="home-product-card__image">
                    <img src={item.image} alt={item.name} />
                  </Link>
                  <div className="home-product-card__body">
                    <h3>{item.name}</h3>
                    <strong>{item.priceLabel}</strong>
                    <span>{item.stockLabel === "Под заказ" || item.stockLabel === "Доступно для предзаказа" ? "В наличии" : item.stockLabel || "В наличии"}</span>
                  </div>
                </article>
              ))}
            </div>
          </article>
        </section>
      </div>

      <div className="home-mobile-screen">
        <section className="home-mobile-hero">
          <img className="home-mobile-hero__bg" src="/images/mobile-home/hero-main.png" alt="Профессиональный инструмент для ваших задач" />
          <Link href="/catalog" className="home-mobile-hero__primary-hitbox" aria-label="Перейти в каталог">
            <span className="sr-only">Перейти в каталог</span>
          </Link>
          <Link href="/catalog" className="home-mobile-hero__secondary-hitbox" aria-label="Открыть каталог">
            <span className="sr-only">Открыть каталог</span>
          </Link>
        </section>

        <section className="home-mobile-section">
          <div className="home-mobile-section__head">
            <h2>Категории</h2>
            <Link href="/catalog">Все категории</Link>
          </div>
          <div className="home-mobile-categories">
            {mobileCategories.map((item) => (
              <Link key={item.title} href={item.href} className="home-mobile-category">
                <img src={item.image} alt={item.title} />
              </Link>
            ))}
          </div>
        </section>

        <section className="home-mobile-benefits">
          <img src="/images/mobile-home/benefits-strip.png" alt="Преимущества D&P Tools" />
        </section>

        <section className="home-mobile-section">
          <div className="home-mobile-section__head">
            <h2>Популярные товары</h2>
            <Link href="/catalog">Все товары</Link>
          </div>
          <div className="home-mobile-products">
            {popularProducts.slice(0, 6).map((item) => (
              <article key={item.slug} className="home-mobile-product">
                <button type="button" className="home-mobile-product__favorite" aria-label="В избранное">♡</button>
                <Link href={`/product/${item.slug}`} className="home-mobile-product__image">
                  <img src={item.image} alt={item.name} />
                </Link>
                <div className="home-mobile-product__body">
                  <span className="home-mobile-product__stock">● В наличии</span>
                  <h3>{item.name}</h3>
                  <small>Код: {item.sku}</small>
                  <strong>{item.priceLabel}</strong>
                </div>
                <button type="button" className="home-mobile-product__cart" aria-label="Добавить в корзину">🛒</button>
              </article>
            ))}
          </div>
        </section>

        <section className="home-mobile-consult">
          <img className="home-mobile-consult__bg" src="/images/mobile-home/consult-bg.png" alt="" aria-hidden="true" />
          <Link href="/contacts" className="home-mobile-consult__action" aria-label="Связаться с нами">
            <span className="sr-only">Связаться с нами</span>
          </Link>
        </section>
      </div>
    </div>
  );
}
