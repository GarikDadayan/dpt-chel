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
            <div className="support-icon-badge">
              <img src={card.icon} alt="" aria-hidden="true" />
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
                <div className="support-icon-badge support-icon-badge--soft">
                  <img src={item.icon} alt="" aria-hidden="true" />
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
            <div className="support-icon-badge support-icon-badge--soft">
              <img src={item.icon} alt="" aria-hidden="true" />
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
