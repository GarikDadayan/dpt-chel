import Link from "next/link";

const highlights = [
  {
    icon: "/images/brands/original.png",
    title: "Оригинальная продукция",
    text: "Поставляем напрямую от проверенных производителей и официальных партнёров.",
  },
  {
    icon: "/images/brands/assortment.png",
    title: "Широкий ассортимент",
    text: "Пластины, державки, фрезы, свёрла и инструментальная оснастка для производства.",
  },
  {
    icon: "/images/brands/tech.png",
    title: "Техническая поддержка",
    text: "Помогаем подобрать инструмент под задачу, режимы резания и материал.",
  },
  {
    icon: "/images/brands/warranty.png",
    title: "Гарантия качества",
    text: "Вся продукция проходит проверку и поставляется с подтверждённым происхождением.",
  },
];

const brands = [
  {
    image: "/images/brands/brand-1.png",
    title: "D&P Tools",
  },
  {
    image: "/images/brands/brand-2.png",
    title: "Zeqyo",
  },
  {
    image: "/images/brands/brand-3.png",
    title: "DaoQin",
  },
  {
    image: "/images/brands/brand-4.png",
    title: "KoyinCut",
  },
  {
    image: "/images/brands/brand-5.png",
    title: "DESKER",
  },
  {
    image: "/images/brands/brand-6.png",
    title: "TaeguTec",
  },
  {
    image: "/images/brands/brand-7.png",
    title: "KORLOY",
  },
  {
    image: "/images/brands/brand-8.png",
    title: "ZCC-CT",
  },
  {
    image: "/images/brands/brand-9.png",
    title: "Sandvik Coromant",
  },
  {
    image: "/images/brands/brand-10.png",
    title: "ISCAR",
  },
  {
    image: "/images/brands/brand-11.png",
    title: "Mitsubishi Materials",
  },
  {
    image: "/images/brands/brand-12.png",
    title: "Kennametal",
  },
];

const primaryBrands = brands.slice(0, 5);
const secondaryBrands = brands.slice(5);
const mobileStats = [
  { value: "50+", label: "Мировых брендов" },
  { value: "100%", label: "Оригинальная продукция" },
  { value: "15+", label: "Стран производителей" },
  { value: "5000+", label: "Довольных клиентов" },
];

export default function BrandsPage() {
  return (
    <div className="page-wrap brands-page">
      <div className="brands-desktop-shell">
        <nav className="promotions-breadcrumbs" aria-label="Хлебные крошки">
          <Link href="/">Главная</Link>
          <span>/</span>
          <span>Бренды</span>
        </nav>

        <section className="brands-hero">
          <div className="brands-hero__copy">
            <h1>Бренды</h1>
            <p>
              Мы работаем только с проверенными производителями, чтобы гарантировать
              высокое качество инструмента и надёжность в работе.
            </p>
          </div>
          <div className="brands-hero__visual">
            <img src="/images/brands/hero-right.png" alt="Инструмент и оснастка D&P Tools" />
          </div>
        </section>

        <section className="brands-highlights">
          {highlights.map((item) => (
            <article key={item.title} className="brands-highlight-card">
              <div className="brands-highlight-card__icon">
                <img src={item.icon} alt="" aria-hidden="true" />
              </div>
              <div>
                <h2>{item.title}</h2>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </section>

        <section className="brands-grid">
          {brands.map((brand) => (
            <article key={brand.image} className="brand-showcase-card">
              <div className="brand-showcase-card__media">
                <img src={brand.image} alt={brand.title} />
              </div>
              <div className="brand-showcase-card__actions">
                <Link href="/catalog">Перейти в каталог →</Link>
              </div>
            </article>
          ))}
        </section>

        <section className="brands-contact-strip">
          <article>
            <strong>+7-963-084-47-86</strong>
            <span>Пн–Пт: 9:00 до 18:00</span>
          </article>
          <article>
            <strong>info@dpt-ural.ru</strong>
            <span>Ответим в течение 15 минут</span>
          </article>
          <article>
            <strong>Россия, Челябинская обл, г.Челябинск, ул Косарева, д 75, офис 18</strong>
            <span>ООО «АРСДИ»</span>
          </article>
        </section>
      </div>

      <div className="brands-mobile-shell">
        <section className="brands-mobile-hero">
          <div className="brands-mobile-hero__copy">
            <span>Проверенные поставщики</span>
            <h1>Бренды</h1>
            <p>
              Подбираем инструмент только от надёжных производителей для серийной
              металлообработки и сложных производственных задач.
            </p>
          </div>
          <div className="brands-mobile-hero__visual">
            <img src="/images/brands/hero-right.png" alt="Инструмент и оснастка D&P Tools" />
          </div>
        </section>

        <section className="brands-mobile-section">
          <div className="brands-mobile-section__head">
            <h2>Наши бренды</h2>
            <Link href="/catalog">В каталог</Link>
          </div>
          <div className="brands-mobile-primary">
            {primaryBrands.map((brand) => (
              <article key={brand.image} className="brands-mobile-primary__card">
                <img src={brand.image} alt={brand.title} />
                <strong>{brand.title}</strong>
              </article>
            ))}
          </div>
          <div className="brands-mobile-secondary">
            {secondaryBrands.map((brand) => (
              <article key={brand.image} className="brands-mobile-secondary__card">
                <img src={brand.image} alt={brand.title} />
              </article>
            ))}
          </div>
        </section>

        <section className="brands-mobile-stats">
          {mobileStats.map((item) => (
            <article key={item.label} className="brands-mobile-stats__card">
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </article>
          ))}
        </section>

        <section className="brands-mobile-banner">
          <img src="/images/brands/hero-right.png" alt="Подбор брендов и инструмента" />
          <div className="brands-mobile-banner__overlay" />
          <div className="brands-mobile-banner__copy">
            <h2>Подберём бренд под задачу</h2>
            <p>От пластин и сверл до оснастки и решений для серийного производства.</p>
            <Link href="/catalog" className="primary-button">
              Перейти в каталог
            </Link>
          </div>
        </section>

        <section className="brands-mobile-contact">
          <article>
            <strong>+7-963-084-47-86</strong>
            <span>Пн–Пт: 9:00–18:00</span>
          </article>
          <article>
            <strong>info@dpt-ural.ru</strong>
            <span>Ответим в течение 15 минут</span>
          </article>
          <article>
            <strong>Россия, Челябинская обл, г.Челябинск, ул Косарева, д 75, офис 18</strong>
            <span>ООО «АРСДИ»</span>
          </article>
        </section>
      </div>
    </div>
  );
}
