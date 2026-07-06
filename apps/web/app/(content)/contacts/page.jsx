import Link from "next/link";

const contactCards = [
  {
    icon: "/images/contacts/mesto.png",
    title: "Адрес",
    lines: [
      "Россия, Челябинская обл, г.Челябинск, ул Косарева, д 75, офис 18",
      "ООО «АРСДИ»",
    ],
  },
  {
    icon: "/images/contacts/telefon.png",
    title: "Телефон",
    lines: ["+7-963-084-47-86", "Пн–Пт: 9:00–18:00"],
  },
  {
    icon: "/images/contacts/pochta.png",
    title: "E-mail",
    lines: ["info@dpt-ural.ru", "Отвечаем в течение 15 минут"],
  },
  {
    icon: "/images/contacts/whatsapp.png",
    title: "WhatsApp",
    lines: ["Напишите нам в WhatsApp", "для быстрого ответа"],
    href: "https://wa.me/79630844786",
    action: "Перейти в чат →",
  },
  {
    icon: "/images/contacts/telegram.png",
    title: "Telegram",
    lines: ["Свяжитесь с нами", "в Telegram"],
    href: "https://t.me/DPT_04",
    action: "Перейти в чат →",
  },
  {
    icon: "/images/contacts/rejimrabot.png",
    title: "Режим работы",
    lines: ["Пн–Пт: 9:00–18:00", "Сб–Вс: выходной"],
  },
];

const workflowCards = [
  {
    icon: "/images/contacts/bistriyotvet.png",
    title: "Быстро отвечаем",
    text: "Отвечаем на заявки в течение 15 минут",
  },
  {
    icon: "/images/contacts/pomosh.png",
    title: "Помогаем с подбором",
    text: "Подберём инструмент под ваши задачи",
  },
  {
    icon: "/images/contacts/dastavka.png",
    title: "Доставка по всей России",
    text: "Работаем с надёжными службами доставки",
  },
  {
    icon: "/images/contacts/galocka.png",
    title: "Гарантия качества",
    text: "Только оригинальная продукция",
  },
];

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
                <div className="contacts-info-card__icon">
                  <img src={card.icon} alt="" aria-hidden="true" />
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
                  <div className="contacts-workflow__icon">
                    <img src={card.icon} alt="" aria-hidden="true" />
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
            <form className="contacts-form">
              <input type="text" placeholder="Ваше имя *" />
              <input type="email" placeholder="E-mail *" />
              <input type="tel" placeholder="Телефон" />
              <textarea placeholder="Сообщение *" rows="5" />
              <label className="contacts-form__agree">
                <input type="checkbox" />
                <span>
                  Я согласен с{" "}
                  <a href="/privacy-policy">политикой конфиденциальности</a>
                </span>
              </label>
              <button type="button" className="primary-button">
                Отправить сообщение
              </button>
            </form>
          </article>
        </div>
      </section>
    </div>
  );
}
