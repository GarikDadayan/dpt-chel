const quickCards = [
  {
    title: "Подбор инструмента",
    text: "Поможем подобрать решение под материал, задачу и режим обработки.",
    icon: "/images/support/selection.png",
    action: "Подробнее",
  },
  {
    title: "Оформление заказа",
    text: "Подскажем по наличию, счёту, срокам и оформлению отгрузки.",
    icon: "/images/support/order.png",
    action: "Подробнее",
  },
  {
    title: "Доставка и оплата",
    text: "Разберём условия доставки, оплаты и сопроводительных документов.",
    icon: "/images/support/delivery.png",
    action: "Подробнее",
  },
  {
    title: "Гарантии",
    text: "Расскажем об оригинальности продукции и условиях поставки.",
    icon: "/images/support/warranty.png",
    action: "Подробнее",
  },
  {
    title: "Документация",
    text: "Поможем с каталогами, техлистами и коммерческими предложениями.",
    icon: "/images/support/docs.png",
    action: "Подробнее",
  },
];

const faqItems = [
  "Как зарегистрироваться на сайте?",
  "Как оформить заказ?",
  "Какие способы оплаты доступны?",
  "Как узнать статус моего заказа?",
  "Как вернуть или обменять товар?",
  "Сколько стоит и сколько занимает доставка?",
  "Где посмотреть счёт и документы?",
];

const supportContacts = [
  {
    title: "Техническая поддержка",
    text: "Консультации по подбору инструмента и техническим вопросам.",
    value: "info@dpt-ural.ru",
    icon: "/images/support/mail.png",
    action: "Написать",
    href: "mailto:info@dpt-ural.ru",
  },
  {
    title: "Отдел продаж",
    text: "Помощь в оформлении заказа и сопровождении отгрузки.",
    value: "+7-963-084-47-86",
    icon: "/images/support/phone.png",
    action: "Позвонить",
    href: "tel:+79630844786",
  },
  {
    title: "Telegram",
    text: "Быстрый контакт по заказу, наличию и срокам поставки.",
    value: "@DPT_04",
    icon: "/images/support/telegram.png",
    action: "Открыть",
    href: "https://t.me/DPT_04",
  },
  {
    title: "Адрес офиса",
    text: "Россия, Челябинская обл, г.Челябинск, ул Косарева, д 75, офис 18",
    value: "ООО «АРСДИ»",
    icon: "/images/support/location.png",
    action: "Карта",
    href: "/contacts",
  },
];

const bottomBenefits = [
  {
    icon: "/images/support/warranty.png",
    title: "Оригинальная продукция",
    text: "Работаем только с проверенными производителями.",
  },
  {
    icon: "/images/support/delivery.png",
    title: "Быстрая доставка",
    text: "Доставляем по всей России и странам СНГ.",
  },
  {
    icon: "/images/support/tech.png",
    title: "Профессиональная поддержка",
    text: "Опытные специалисты всегда на связи.",
  },
  {
    icon: "/images/support/order.png",
    title: "Возврат и обмен",
    text: "Помогаем быстро решить вопросы по заказу.",
  },
];

const strokeProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const supportIcons = {
  "/images/support/selection.png": (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <circle cx="12" cy="12" r="7.5" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 1.8v3.2M12 19v3.2M1.8 12H5M19 12h3.2" />
    </svg>
  ),
  "/images/support/order.png": (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <rect x="5" y="4" width="14" height="17" rx="2.2" />
      <path d="M9 4h6v3H9z" />
      <path d="M8.5 11.5h7M8.5 15h5" />
    </svg>
  ),
  "/images/support/delivery.png": (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="M2.5 6.5h11v9h-11z" />
      <path d="M13.5 9.5H17l3 3v3h-6.5z" />
      <circle cx="6.5" cy="17.5" r="1.7" />
      <circle cx="17" cy="17.5" r="1.7" />
    </svg>
  ),
  "/images/support/warranty.png": (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="M12 3.5 5 6v5.5c0 4.3 3 7.4 7 8.9 4-1.5 7-4.6 7-8.9V6z" />
      <path d="m9.2 12 2 2 3.6-3.8" />
    </svg>
  ),
  "/images/support/docs.png": (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="M6 3h7l5 5v13H6z" />
      <path d="M13 3v5h5" />
      <path d="M9 13h6M9 16.5h6" />
    </svg>
  ),
  "/images/support/mail.png": (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="m4 8 8 5.5L20 8" />
    </svg>
  ),
  "/images/support/phone.png": (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="M6.3 3.5 9 4.2l1 3.8-2.1 1.4a12.5 12.5 0 0 0 6.7 6.7l1.4-2.1 3.8 1 .7 2.7a2 2 0 0 1-2 2.4A16.5 16.5 0 0 1 3.9 5.5a2 2 0 0 1 2.4-2z" />
    </svg>
  ),
  "/images/support/telegram.png": (
    <svg viewBox="0 0 24 24" fill="none" stroke="#229ED9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 4.5 2.8 11.3c-.6.2-.6 1 0 1.2l4.4 1.4L18 6.6" />
      <path d="m7.2 13.9.3 4.4c.3.1.6 0 .9-.3l2.2-2.1 4.2 3.1c.5.3 1 .1 1.1-.5L21 4.5" />
      <path d="m7.5 13.9 8-6.5-5.9 7.1" />
    </svg>
  ),
  "/images/support/location.png": (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="M12 21s6.5-5.7 6.5-10.5a6.5 6.5 0 0 0-13 0C5.5 15.3 12 21 12 21z" />
      <circle cx="12" cy="10.3" r="2.4" />
    </svg>
  ),
  "/images/support/tech.png": (
    <svg viewBox="0 0 24 24" {...strokeProps}>
      <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
      <path d="M4.5 13.5h2.5v5.5H5.5a1 1 0 0 1-1-1z" />
      <path d="M19.5 13.5H17v5.5h1.5a1 1 0 0 0 1-1z" />
      <path d="M19 19a4 4 0 0 1-4 3h-2" />
    </svg>
  ),
};

export default function SupportPage() {
  return (
    <div className="page-wrap support-page">
      <section className="support-hero-card">
        <div className="support-hero-card__copy">
          <div className="catalog-breadcrumbs">Главная / Помощь и поддержка</div>
          <h1>Помощь и поддержка</h1>
          <p>Мы всегда готовы помочь и ответить на ваши вопросы по инструменту, заказам и поставкам.</p>
        </div>
        <div className="support-hero-card__visual">
          <img src="/images/support/hero.png" alt="Поддержка D&P Tools" />
        </div>
      </section>

      <section className="support-quick-grid">
        {quickCards.map((card) => (
          <article key={card.title} className="support-quick-card">
            <div className="support-icon-badge" aria-hidden="true">
              {supportIcons[card.icon]}
            </div>
            <h2>{card.title}</h2>
            <p>{card.text}</p>
            <button type="button">{card.action} →</button>
          </article>
        ))}
      </section>

      <section className="support-main-grid">
        <article className="support-faq-card">
          <div className="support-faq-card__head">
            <h2>Часто задаваемые вопросы</h2>
            <p>Собрали ответы на самые частые вопросы по выбору инструмента и оформлению заказа.</p>
          </div>
          <div className="support-faq-card__content">
            <div className="support-faq-list">
              {faqItems.map((item) => (
                <button key={item} type="button" className="support-faq-item">
                  <span>{item}</span>
                  <span>⌄</span>
                </button>
              ))}
              <button type="button" className="support-faq-all">Все вопросы и ответы →</button>
            </div>
            <div className="support-faq-visual">
              <img src="/images/support/bottom.png" alt="Помощь по подбору инструмента" />
              <div className="support-faq-visual__copy">
                <h3>Не нашли ответ?</h3>
                <p>Напишите нам, и мы свяжемся с вами в ближайшее время.</p>
                <button type="button">Задать вопрос</button>
              </div>
            </div>
          </div>
        </article>

        <aside className="support-contact-panel">
          <h2>Связаться с нами</h2>
          <div className="support-contact-list">
            {supportContacts.map((item) => (
              <article key={item.title} className="support-contact-item">
                <div className="support-icon-badge support-icon-badge--soft" aria-hidden="true">
                  {supportIcons[item.icon]}
                </div>
                <div className="support-contact-item__copy">
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <strong>{item.value}</strong>
                </div>
                <a href={item.href}>{item.action}</a>
              </article>
            ))}
          </div>
        </aside>
      </section>

      <section className="support-bottom-strip">
        {bottomBenefits.map((item) => (
          <article key={item.title} className="support-bottom-strip__item">
            <div className="support-icon-badge support-icon-badge--soft" aria-hidden="true">
              {supportIcons[item.icon]}
            </div>
            <div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
