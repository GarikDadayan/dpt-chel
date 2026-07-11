import Link from "next/link";
import LeadForm from "../../../components/LeadForm";

const contactCards = [
  {
    key: "address",
    title: "Адрес",
    lines: [
      "Россия, Челябинская обл, г.Челябинск, ул Косарева, д 75, офис 18",
      "ООО «АРСДИ»",
    ],
  },
  {
    key: "phone",
    title: "Телефон",
    lines: ["+7-963-084-47-86", "Пн–Пт: 9:00–18:00"],
  },
  {
    key: "email",
    title: "E-mail",
    lines: ["info@dpt-ural.ru", "Отвечаем в течение 15 минут"],
  },
  {
    key: "whatsapp",
    title: "WhatsApp",
    lines: ["Напишите нам в WhatsApp", "для быстрого ответа"],
    href: "https://wa.me/79630844786",
    action: "Перейти в чат →",
  },
  {
    key: "telegram",
    title: "Telegram",
    lines: ["Свяжитесь с нами", "в Telegram"],
    href: "https://t.me/DPT_04",
    action: "Перейти в чат →",
  },
  {
    key: "schedule",
    title: "Режим работы",
    lines: ["Пн–Пт: 9:00–18:00", "Сб–Вс: выходной"],
  },
];

const workflowCards = [
  {
    key: "fast",
    title: "Быстро отвечаем",
    text: "Отвечаем на заявки в течение 15 минут",
  },
  {
    key: "help",
    title: "Помогаем с подбором",
    text: "Подберём инструмент под ваши задачи",
  },
  {
    key: "delivery",
    title: "Доставка по всей России",
    text: "Работаем с надёжными службами доставки",
  },
  {
    key: "guarantee",
    title: "Гарантия качества",
    text: "Только оригинальная продукция",
  },
];

const strokeProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const contactIcons = {
  address: (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="M12 21s6.5-5.7 6.5-10.5a6.5 6.5 0 0 0-13 0C5.5 15.3 12 21 12 21z" />
      <circle cx="12" cy="10.3" r="2.4" />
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
  whatsapp: (
    <svg viewBox="0 0 24 24" fill="none" stroke="#25D366" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z" />
      <path d="M9 8.3c.3-.1.6 0 .8.4l.7 1.4c.1.3.1.5-.1.8l-.5.6c.7 1.3 1.6 2.2 2.9 2.9l.6-.5c.2-.2.5-.3.8-.1l1.4.7c.3.2.5.5.4.8-.2 1-1.1 1.7-2.1 1.6a7 7 0 0 1-6.1-6.1c-.1-1 .6-1.9 1.6-2.1z" />
    </svg>
  ),
  telegram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="#229ED9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 4.5 2.8 11.3c-.6.2-.6 1 0 1.2l4.4 1.4L18 6.6" />
      <path d="m7.2 13.9.3 4.4c.3.1.6 0 .9-.3l2.2-2.1 4.2 3.1c.5.3 1 .1 1.1-.5L21 4.5" />
      <path d="m7.5 13.9 8-6.5-5.9 7.1" />
    </svg>
  ),
  schedule: (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <circle cx="12" cy="12" r="8.3" />
      <path d="M12 7.5V12l3 1.8" />
    </svg>
  ),
  fast: (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="M4.5 5.5h15v9h-9l-4 3.5z" />
      <path d="M8 9h8M8 11.6h5" />
    </svg>
  ),
  help: (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="m14.5 6.5 3 3-7.5 7.5-3.5 1 1-3.5z" />
      <path d="m13 8 3 3" />
      <path d="M6 4.5 4.5 6l2 2L8 6.5z" />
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
  guarantee: (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="M12 3.5 5 6v5.5c0 4.3 3 7.4 7 8.9 4-1.5 7-4.6 7-8.9V6z" />
      <path d="m9.2 12 2 2 3.6-3.8" />
    </svg>
  ),
};

export default function ContactsPage() {
  return (
    <div className="page-wrap contacts-page">
      <nav className="promotions-breadcrumbs" aria-label="Хлебные крошки">
        <Link href="/">Главная</Link>
        <span>/</span>
        <span>Контакты</span>
      </nav>

      <section className="contacts-hero">
        <div className="contacts-hero__copy">
          <h1>Контакты</h1>
          <p>
            Мы всегда готовы ответить на ваши вопросы, помочь в подборе
            инструмента и оформить заказ.
          </p>
        </div>
        <div className="contacts-hero__visual">
          <img src="/images/contacts/photosprava.png" alt="Инструмент D&P Tools" />
        </div>
      </section>

      <section className="contacts-layout">
        <div className="contacts-layout__left">
          <div className="contacts-card-grid">
            {contactCards.map((card) => (
              <article key={card.title} className="contacts-info-card panel-card">
                <div className="contacts-info-card__icon" aria-hidden="true">
                  {contactIcons[card.key]}
                </div>
                <div className="contacts-info-card__body">
                  <h2>{card.title}</h2>
                  {card.lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                  {card.href ? (
                    <a href={card.href} target="_blank" rel="noopener noreferrer">
                      {card.action}
                    </a>
                  ) : null}
                </div>
              </article>
            ))}
          </div>

          <article className="contacts-workflow panel-card">
            <h2>Как с нами удобно работать</h2>
            <div className="contacts-workflow__grid">
              {workflowCards.map((card) => (
                <div key={card.title} className="contacts-workflow__item">
                  <div className="contacts-workflow__icon" aria-hidden="true">
                    {contactIcons[card.key]}
                  </div>
                  <div>
                    <h3>{card.title}</h3>
                    <p>{card.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>

        <div className="contacts-layout__right">
          <article className="contacts-map-card panel-card">
            <img src="/images/contacts/karta.png" alt="Карта расположения офиса" />
          </article>

          <article className="contacts-form-card panel-card">
            <h2>Напишите нам</h2>
            <LeadForm
              className="contacts-form"
              buttonClassName="primary-button"
              buttonLabel="Отправить сообщение"
              showAgree
              source="Контакты"
            />
          </article>
        </div>
      </section>
    </div>
  );
}
