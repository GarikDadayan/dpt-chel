import Link from "next/link";

const benefits = [
  {
    icon: "/images/about/123.png",
    title: "Оригинальная продукция",
    text: "Поставляем инструмент только от проверенных производителей. Гарантируем подлинность и высокое качество.",
  },
  {
    icon: "/images/about/1234.png",
    title: "Подбор под задачу",
    text: "Наши специалисты помогут подобрать оптимальный инструмент под вашу задачу и условия обработки.",
  },
  {
    icon: "/images/about/515.png",
    title: "Поставка по России",
    text: "Доставляем заказы по всей России надежными службами и в кратчайшие сроки.",
  },
  {
    icon: "/images/about/361.png",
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
    icon: "/images/about/1.png",
    title: "Получаем заявку",
    text: "Вы оставляете заявку или связываетесь с нами удобным способом.",
  },
  {
    icon: "/images/about/211.png",
    title: "Подбираем инструмент",
    text: "Анализируем задачу и подбираем оптимальный вариант инструмента.",
  },
  {
    icon: "/images/about/311.png",
    title: "Согласовываем наличие и сроки",
    text: "Уточняем наличие на складе и согласовываем сроки поставки.",
  },
  {
    icon: "/images/about/31.png",
    title: "Отгружаем заказ",
    text: "Быстро и надежно отгружаем заказ удобной для вас транспортной компанией.",
  },
  {
    icon: "/images/about/41.png",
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
    icon: "/images/about/411.png",
    title: "+7 (963) 084-47-86",
    text: "Пн–Пт: с 9:00 до 18:00",
    href: "tel:+79630844786",
  },
  {
    icon: "/images/about/4111.png",
    title: "info@dpt-ural.ru",
    text: "Ответим в течение 15 минут",
    href: "mailto:info@dpt-ural.ru",
  },
  {
    icon: "/images/about/51.png",
    title: "Россия, Челябинская обл., г. Челябинск, ул. Косарева, д. 75, офис 18",
    text: "Пн–Пт: с 9:00 до 18:00",
  },
];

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
            <div className="about-benefit-card__icon">
              <img src={item.icon} alt="" aria-hidden="true" />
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
              <div className="about-step-card__icon">
                <img src={item.icon} alt="" aria-hidden="true" />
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
            <div className="about-contact-card__icon">
              <img src={item.icon} alt="" aria-hidden="true" />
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
