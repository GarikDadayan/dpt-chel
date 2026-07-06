import Link from "next/link";

const topicCards = [
  { title: "Полезные советы", text: "Техники и рекомендации" },
  { title: "Обзоры инструмента", text: "Разбор характеристик и новинок" },
  { title: "Технологии обработки", text: "Современные методы и подходы" },
  { title: "Материалы", text: "Всё о металлах и сплавах" },
  { title: "Новости и события", text: "Новости компании и индустрии" },
];

const categoryTabs = [
  "Все категории",
  "Полезные советы",
  "Обзоры инструмента",
  "Технологии обработки",
  "Материалы",
  "Новости и события",
];

const posts = [
  {
    title: "Как выбрать фрезу для ЧПУ-станка",
    excerpt: "Разбираем основные типы фрез, их особенности и рекомендации по выбору под разные задачи.",
    category: "Полезные советы",
    date: "15 мая 2024",
    time: "5 мин",
    image: "/images/blog/blog-1.png",
  },
  {
    title: "Обзор пластин Deskar: качество и надёжность",
    excerpt: "Преимущества пластин Deskar, области применения и реальные результаты.",
    category: "Обзоры инструмента",
    date: "8 мая 2024",
    time: "7 мин",
    image: "/images/blog/blog-2.png",
  },
  {
    title: "Режимы резания при токарной обработке",
    excerpt: "Как правильно подбирать режимы резания для повышения стойкости инструмента.",
    category: "Технологии обработки",
    date: "1 мая 2024",
    time: "6 мин",
    image: "/images/blog/blog-3.png",
  },
  {
    title: "СОЖ: зачем нужна и как выбрать",
    excerpt: "Разбираемся в типах СОЖ и их влиянии на процесс обработки и срок службы инструмента.",
    category: "Полезные советы",
    date: "24 апреля 2024",
    time: "4 мин",
    image: "/images/blog/blog-4.png",
  },
  {
    title: "Обзор оправок и патронов",
    excerpt: "Виды оправок, патронов и их применение на станках ЧПУ.",
    category: "Обзоры инструмента",
    date: "17 апреля 2024",
    time: "6 мин",
    image: "/images/blog/blog-5.png",
  },
  {
    title: "Черновая и чистовая обработка: в чём разница",
    excerpt: "Особенности черновой и чистовой обработки и как добиться максимальной точности.",
    category: "Технологии обработки",
    date: "10 апреля 2024",
    time: "5 мин",
    image: "/images/blog/blog-6.png",
  },
  {
    title: "Виды твёрдых сплавов и их применение",
    excerpt: "Основные марки твёрдых сплавов и их характеристики.",
    category: "Материалы",
    date: "3 апреля 2024",
    time: "5 мин",
    image: "/images/blog/blog-7.png",
  },
  {
    title: "Как продлить срок службы инструмента",
    excerpt: "Практические рекомендации по увеличению стойкости инструмента.",
    category: "Полезные советы",
    date: "27 марта 2024",
    time: "4 мин",
    image: "/images/blog/blog-8.png",
  },
  {
    title: "Новинка: расточные головки D&P",
    excerpt: "Рассказываем о новой линейке расточных головок и их возможностях.",
    category: "Новости и события",
    date: "20 марта 2024",
    time: "3 мин",
    image: "/images/blog/blog-9.png",
  },
];

export default function BlogPage() {
  return (
    <div className="page-wrap blog-page">
      <nav className="promotions-breadcrumbs" aria-label="Хлебные крошки">
        <Link href="/">Главная</Link>
        <span>/</span>
        <span>Блог</span>
      </nav>

      <section className="blog-hero">
        <div className="blog-hero__copy">
          <h1>Блог</h1>
          <p>
            Здесь мы делимся полезной информацией о металлообработке,
            инструменте и технологиях.
          </p>
        </div>
        <div className="blog-hero__visual">
          <img src="/images/blog/blog-hero.png" alt="Материалы и статьи D&P Tools" />
        </div>
      </section>

      <section className="blog-topics">
        {topicCards.map((item) => (
          <article key={item.title} className="blog-topic-card">
            <h2>{item.title}</h2>
            <p>{item.text}</p>
          </article>
        ))}
      </section>

      <section className="blog-toolbar">
        <label className="blog-search">
          <input type="text" placeholder="Поиск по статьям" />
          <span>⌕</span>
        </label>

        <label className="blog-select">
          <select defaultValue="Все категории">
            {categoryTabs.map((tab) => (
              <option key={tab} value={tab}>
                {tab}
              </option>
            ))}
          </select>
          <span>⌄</span>
        </label>
      </section>

      <section className="blog-grid">
        {posts.map((post) => (
          <article key={post.title} className="blog-card">
            <div className="blog-card__image">
              <img src={post.image} alt={post.title} />
            </div>
            <div className="blog-card__body">
              <span className="blog-card__category">{post.category}</span>
              <h3>{post.title}</h3>
              <p>{post.excerpt}</p>
              <div className="blog-card__meta">
                <span>{post.date}</span>
                <span>{post.time}</span>
              </div>
            </div>
          </article>
        ))}
      </section>

      <div className="blog-pagination">
        <button type="button" aria-label="Назад">
          ‹
        </button>
        <button type="button" className="is-active">
          1
        </button>
        <button type="button">2</button>
        <button type="button">3</button>
        <button type="button">...</button>
        <button type="button">10</button>
        <button type="button" aria-label="Вперёд">
          ›
        </button>
      </div>
    </div>
  );
}
