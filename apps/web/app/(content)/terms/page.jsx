import Link from "next/link";

const sections = [
  {
    number: "01",
    title: "Общие положения",
    icon: "📄",
    items: [
      "Настоящие условия описывают порядок оформления, оплаты, отгрузки и возврата товаров, размещённых в каталоге ООО «АРСДИ».",
      "Мы работаем с юридическими и физическими лицами, поддерживаем поставки по всей России.",
    ],
  },
  {
    number: "02",
    title: "Оформление заказа",
    icon: "🛒",
    items: [
      "Заказ можно оформить через сайт, по телефону, в WhatsApp или Telegram.",
      "Для оформления нужны наименование товара, количество, реквизиты компании и контактные данные.",
      "Если позиции нет на складе, менеджер предложит аналог или согласует срок поставки.",
    ],
  },
  {
    number: "03",
    title: "Подтверждение заказа",
    icon: "✅",
    items: [
      "После получения заявки менеджер связывается с вами для подтверждения наличия, цены и сроков.",
      "При необходимости мы отправим коммерческое предложение, счёт или подбор инструмента под задачу.",
    ],
  },
  {
    number: "04",
    title: "Цены и оплата",
    icon: "₽",
    items: [
      "Все цены указаны в рублях и могут уточняться по конкретной позиции и объёму заказа.",
      "Оплата возможна по счёту для юр. лиц, переводом или иным согласованным способом.",
      "Минимальная сумма заказа и условия скидок обсуждаются индивидуально с менеджером.",
    ],
  },
  {
    number: "05",
    title: "Отгрузка и получение",
    icon: "🚚",
    items: [
      "Отгрузка выполняется после поступления оплаты или по согласованным условиям договора.",
      "Доставка осуществляется транспортными компаниями и курьерскими службами по всей России.",
      "Менеджер заранее сообщает срок, трек-номер и комплект сопроводительных документов.",
    ],
  },
  {
    number: "06",
    title: "Возврат и обмен",
    icon: "↩",
    items: [
      "Возврат или обмен возможен в случае заводского брака либо ошибки в комплектации.",
      "Заявка рассматривается индивидуально с учётом состояния товара и документации.",
    ],
  },
  {
    number: "07",
    title: "Ответственность",
    icon: "🛡",
    items: [
      "Мы отвечаем за корректность поставки, соответствие спецификации и комплект документов.",
      "Покупатель несёт ответственность за корректность реквизитов, выбранных позиций и условий эксплуатации.",
    ],
  },
  {
    number: "08",
    title: "Контакты",
    icon: "📞",
    items: [
      "+7-963-084-47-86",
      "info@dpt-ural.ru",
      "Россия, Челябинская обл, г.Челябинск, ул Косарева, д 75, офис 18",
    ],
  },
];

const menuItems = sections.map(({ number, title }) => ({ id: number, label: title }));

export default function TermsPage() {
  return (
    <div className="page-wrap terms-page">
      <nav className="promotions-breadcrumbs" aria-label="Хлебные крошки">
        <Link href="/">Главная</Link>
        <span>/</span>
        <span>Условия заказа</span>
      </nav>

      <section className="terms-hero">
        <div className="terms-hero__copy">
          <h1>Условия заказа</h1>
          <p>
            Ознакомьтесь с основными условиями оформления и выполнения заказов
            в компании D&amp;P Tools.
          </p>
        </div>
        <div className="terms-hero__chip">Инструмент и оснастка D&amp;P Tools</div>
      </section>

      <section className="terms-layout">
        <aside className="terms-sidebar">
          <div className="terms-sidebar__menu">
            <div className="terms-sidebar__title">Условия заказа</div>
            {menuItems.map((item, index) => (
              <a
                key={item.id}
                href={`#section-${item.id}`}
                className={index === 0 ? "is-active" : ""}
              >
                <span>{item.label}</span>
                <span>›</span>
              </a>
            ))}
          </div>

          <div className="terms-help">
            <h3>Нужна помощь?</h3>
            <p>
              Наши менеджеры всегда на связи и помогут с заказом, подбором
              инструмента и документами.
            </p>
            <a href="https://wa.me/79630844786" target="_blank" rel="noreferrer">WhatsApp</a>
            <a href="https://t.me/DPT_04" target="_blank" rel="noreferrer">Telegram</a>
            <a href="tel:+79630844786">+7-963-084-47-86</a>
            <a href="mailto:info@dpt-ural.ru">info@dpt-ural.ru</a>
          </div>
        </aside>

        <div className="terms-main">
          {sections.map((section) => (
            <article key={section.number} id={`section-${section.number}`} className="terms-card">
              <div className="terms-card__icon">{section.icon}</div>
              <div className="terms-card__body">
                <div className="terms-card__head">
                  <span>{section.number}</span>
                  <h2>{section.title}</h2>
                </div>
                <ul>
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="terms-card__arrow">›</div>
            </article>
          ))}
        </div>
      </section>

      <section className="terms-contact-strip">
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
          <span>Пн–Пт: 9:00 до 18:00</span>
        </article>
      </section>
    </div>
  );
}
