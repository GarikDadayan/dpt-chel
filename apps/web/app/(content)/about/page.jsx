import Link from "next/link";

const benefits = [
  {
    key: "guarantee",
    title: "Оригинальная продукция",
    text: "Поставляем инструмент только от проверенных производителей. Гарантируем подлинность и высокое качество.",
  },
  {
    key: "select",
    title: "Подбор под задачу",
    text: "Наши специалисты помогут подобрать оптимальный инструмент под вашу задачу и условия обработки.",
  },
  {
    key: "delivery",
    title: "Поставка по России",
    text: "Доставляем заказы по всей России надежными службами и в кратчайшие сроки.",
  },
  {
    key: "support",
    title: "Техническая поддержка",
    text: "Консультируем по подбору, режимам резания и применению инструмента на всех этапах сотрудничества.",
  },
];

const assortment = [
  { image: "/images/about/155.png", title: "Точение", slug: "tochenie" },
  { image: "/images/about/1515.png", title: "Обработка отверстий", slug: "obrabotka-otverstiy" },
  { image: "/images/about/3215.png", title: "Фрезерование", slug: "frezerovanie" },
  { image: "/images/about/3113.png", title: "Оснастка для станков", slug: "osnastka-dlya-stankov" },
  { image: "/images/about/845.png", title: "Специальный инструмент", slug: "spetsialnyy-instrument" },
];

const workflow = [
  {
    key: "request",
    title: "Получаем заявку",
    text: "Вы оставляете заявку или связываетесь с нами удобным способом.",
  },
  {
    key: "pick",
    title: "Подбираем инструмент",
    text: "Анализируем задачу и подбираем оптимальный вариант инструмента.",
  },
  {
    key: "agree",
    title: "Согласовываем наличие и сроки",
    text: "Уточняем наличие на складе и согласовываем сроки поставки.",
  },
  {
    key: "ship",
    title: "Отгружаем заказ",
    text: "Быстро и надежно отгружаем заказ удобной для вас транспортной компанией.",
  },
  {
    key: "care",
    title: "Сопровождаем после покупки",
    text: "Оказываем техническую поддержку и помогаем в решении возникающих вопросов.",
  },
];

const brands = [
  { image: "/images/about/bd6041.png", title: "D&P Tools" },
  { image: "/images/about/333323.png", title: "Optmize" },
  { image: "/images/about/456.png", title: "Deskar" },
  { image: "/images/about/95645.png", title: "DaoQin" },
  { image: "/images/about/8459.png", title: "Zegyo" },
];

const contacts = [
  {
    key: "phone",
    title: "+7 (963) 084-47-86",
    text: "Пн–Пт: с 9:00 до 18:00",
    href: "tel:+79630844786",
  },
  {
    key: "email",
    title: "info@dpt-ural.ru",
    text: "Ответим в течение 15 минут",
    href: "mailto:info@dpt-ural.ru",
  },
  {
    key: "address",
    title: "Россия, Челябинская обл., г. Челябинск, ул. Косарева, д. 75, офис 18",
    text: "Пн–Пт: с 9:00 до 18:00",
  },
];

const strokeProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const aboutIcons = {
  guarantee: (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="M12 3.5 5 6v5.5c0 4.3 3 7.4 7 8.9 4-1.5 7-4.6 7-8.9V6z" />
      <path d="m9.2 12 2 2 3.6-3.8" />
    </svg>
  ),
  select: (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <circle cx="12" cy="12" r="7.5" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 1.8v3.2M12 19v3.2M1.8 12H5M19 12h3.2" />
    </svg>
  ),
  delivery: (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="M2.5 6.5h11v9h-11z" />
      <path d="M13.5 9.5H17l3 3v3h-6.5z" />
      <circle cx="6.5" cy="17.5" r="1.7" />
      <circle cx="17" cy="17.5" r="1.7" />
    </svg>
  ),
  support: (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
      <path d="M4.5 13.5h2.5v5.5H5.5a1 1 0 0 1-1-1z" />
      <path d="M19.5 13.5H17v5.5h1.5a1 1 0 0 0 1-1z" />
      <path d="M19 19a4 4 0 0 1-4 3h-2" />
    </svg>
  ),
  request: (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <rect x="5" y="4" width="14" height="17" rx="2.2" />
      <path d="M9 4h6v3H9z" />
      <path d="M8.5 11.5h7M8.5 15h5" />
    </svg>
  ),
  pick: (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  ),
  agree: (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="M9.5 6h10M9.5 12h10M9.5 18h10" />
      <path d="m3 5 1.4 1.4L7 3.8M3 11l1.4 1.4L7 9.8M3 17l1.4 1.4L7 15.8" />
    </svg>
  ),
  ship: (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z" />
      <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
    </svg>
  ),
  care: (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="M12 20.5s-7-4.3-7-9.4A3.9 3.9 0 0 1 12 8.4a3.9 3.9 0 0 1 7 2.7c0 5.1-7 9.4-7 9.4z" />
    </svg>
  ),
  phone: (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="M6.3 3.5 9 4.2l1 3.8-2.1 1.4a12.5 12.5 0 0 0 6.7 6.7l1.4-2.1 3.8 1 .7 2.7a2 2 0 0 1-2 2.4A16.5 16.5 0 0 1 3.9 5.5a2 2 0 0 1 2.4-2z" />
    </svg>
  ),
  email: (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="m4 8 8 5.5L20 8" />
    </svg>
  ),
  address: (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="M12 21s6.5-5.7 6.5-10.5a6.5 6.5 0 0 0-13 0C5.5 15.3 12 21 12 21z" />
      <circle cx="12" cy="10.3" r="2.4" />
    </svg>
  ),
};

export default function AboutPage() {
  return (
    <div className="page-wrap about-page">
      <nav className="about-breadcrumbs" aria-label="Хлебные крошки">
        <Link href="/">Главная</Link>
        <span>›</span>
        <span>О компании</span>
      </nav>

      <section className="about-hero">
        <img className="about-hero__decor about-hero__decor--left" src="/images/about/декор1.png" alt="" aria-hidden="true" />
        <img className="about-hero__decor about-hero__decor--right" src="/images/about/декор2.png" alt="" aria-hidden="true" />
        <div className="about-hero__copy">
          <h1>О компании</h1>
          <p>
            D&amp;P Tools — поставка инструмента и оснастки для станков с ЧПУ и
            универсального оборудования.
          </p>
        </div>
        <div className="about-hero__visual">
          <img src="/images/about/главня.png" alt="Инструмент и оснастка D&P Tools" />
        </div>
      </section>

      <section className="about-company panel-card">
        <div className="about-company__copy">
          <h2>D&amp;P Tools — инструмент для производства</h2>
          <p>
            Мы помогаем производственным компаниям подобрать и поставить
            металлорежущий инструмент, оснастку, пластины, фрезы, сверла,
            державки и комплектующие для металлообработки.
          </p>
          <p>
            Работаем с предприятиями различных отраслей: машиностроение,
            приборостроение, металлоконструкции, энергетика, ремонтные и
            сервисные производства.
          </p>
        </div>
        <div className="about-company__visual">
          <img src="/images/about/окомпнии.png" alt="Производственная обработка" />
        </div>
      </section>

      <section className="about-benefits">
        {benefits.map((item) => (
          <article key={item.title} className="about-benefit-card panel-card">
            <div className="about-benefit-card__icon" aria-hidden="true">
              {aboutIcons[item.key]}
            </div>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </section>

      <section className="about-assortment">
        <div className="about-section-head">
          <h2>Наш ассортимент</h2>
        </div>
        <div className="about-assortment__grid">
          {assortment.map((item) => (
            <Link
              key={item.title}
              href={`/catalog?category=${item.slug}`}
              className="about-assortment__card"
            >
              <div className="about-assortment__image">
                <img src={item.image} alt={item.title} />
              </div>
              <strong>{item.title}</strong>
            </Link>
          ))}
        </div>
      </section>

      <section className="about-workflow">
        <div className="about-section-head">
          <h2>Как мы работаем</h2>
        </div>
        <div className="about-workflow__line" aria-hidden="true" />
        <div className="about-workflow__grid">
          {workflow.map((item) => (
            <article key={item.title} className="about-step-card panel-card">
              <div className="about-step-card__icon" aria-hidden="true">
                {aboutIcons[item.key]}
              </div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-brands">
        <div className="about-section-head">
          <h2>Бренды, с которыми мы работаем</h2>
        </div>
        <div className="about-brands__grid">
          {brands.map((brand) => (
            <article key={brand.title} className="about-brand-card panel-card">
              <img src={brand.image} alt={brand.title} />
            </article>
          ))}
        </div>
      </section>

      <section className="about-cta">
        <div className="about-cta__copy">
          <h2>Нужна помощь с подбором инструмента?</h2>
          <p>
            Оставьте заявку — подберем инструмент под вашу задачу и предложим
            оптимальные варианты поставки.
          </p>
          <Link href="/contacts" className="primary-button">
            Получить консультацию
          </Link>
        </div>
      </section>

      <section className="about-contacts">
        {contacts.map((item) => (
          <article key={item.title} className="about-contact-card panel-card">
            <div className="about-contact-card__icon" aria-hidden="true">
              {aboutIcons[item.key]}
            </div>
            {item.href ? (
              <a href={item.href}>{item.title}</a>
            ) : (
              <strong>{item.title}</strong>
            )}
            <p>{item.text}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
