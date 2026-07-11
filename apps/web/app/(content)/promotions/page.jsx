"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import LeadForm from "../../../components/LeadForm";

const promoTabs = [
  { id: "all", label: "Все акции" },
  { id: "frezerovanie", label: "Фрезерование" },
  { id: "tochenie", label: "Точение" },
  { id: "sverlenie", label: "Сверление" },
  { id: "osnastka", label: "Оснастка" },
  { id: "izmeritelnyj", label: "Измерительный инструмент" },
  { id: "rashodniki", label: "Расходные материалы" },
];

const heroSlides = [
  {
    id: "main",
    image: "/images/promotions/hero-main.jpg",
    href: "/catalog?category=frezerovanie",
    title: "Скидки на инструмент до 15%",
    text: "Только до конца месяца на выбранные группы товаров и производителей.",
  },
  {
    id: "turning",
    image: "/images/promotions/discount-15.png",
    href: "/catalog?category=tochenie",
    title: "Скидка 15% на пластины Tungaloy",
    text: "Выбранные позиции для серийной токарной обработки.",
  },
  {
    id: "kit",
    image: "/images/promotions/kit-body.png",
    href: "/catalog?category=osnastka-dlya-stankov",
    title: "Комплект корпус + пластина",
    text: "Выгодная цена при покупке корпуса и пластин вместе.",
  },
  {
    id: "delivery",
    image: "/images/promotions/delivery.png",
    href: "/terms",
    title: "Бесплатная доставка по России",
    text: "Для заказов от 30 000 ₽ по регулярным складским позициям.",
  },
];

const promoCards = [
  {
    tag: "tochenie",
    badge: "-15%",
    title: "Скидка 15% на твердосплавные фрезы",
    text: "На весь ассортимент фрез для серийной обработки.",
    date: "Действует до 31.07.2026",
    image: "/images/promotions/discount-15.png",
    href: "/catalog?category=tochenie",
  },
  {
    tag: "osnastka",
    badge: "Набор",
    title: "Комплект корпус + пластина по выгодной цене",
    text: "При покупке корпуса и пластин вместе вы получаете дополнительную скидку.",
    date: "Действует до 17.07.2026",
    image: "/images/promotions/kit-body.png",
    href: "/catalog?category=osnastka-dlya-stankov",
  },
  {
    tag: "rashodniki",
    badge: "Доставка",
    title: "Бесплатная доставка по России",
    text: "При заказе от 30 000 ₽ доставка до терминала бесплатно.",
    date: "Постоянная акция",
    image: "/images/promotions/delivery.png",
    href: "/terms",
  },
  {
    tag: "frezerovanie",
    badge: "-5%",
    title: "Скидка 5% на фрезерный инструмент",
    text: "Фрезы и насадные инструменты со скидкой 5%.",
    date: "Действует до 31.07.2026",
    image: "/images/promotions/discount-5.png",
    href: "/catalog?category=frezerovanie",
  },
];

const promoBrands = [
  { name: "D&P tools", note: "Спецпредложения" },
  { name: "DaoQin", note: "Скидки до 10%" },
  { name: "DESKER", note: "Акции на пластины" },
  { name: "Zegyo", note: "Выгодные комплекты" },
  { name: "KoyinCut", note: "Сезонные предложения" },
];

const promoBenefits = [
  { key: "original", title: "Оригинальная продукция", text: "Работаем только с проверенными производителями" },
  { key: "delivery", title: "Быстрая доставка", text: "Доставка по всей России и странам СНГ" },
  { key: "support", title: "Профессиональная поддержка", text: "Опытные специалисты всегда на связи" },
  { key: "return", title: "Возврат и обмен", text: "Упрощённые условия возврата и замены" },
];

const promoIcons = {
  original: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="9" r="5" />
      <path d="M8.6 13.2 7 21l5-2.8L17 21l-1.6-7.8" />
      <path d="m9.7 9 1.6 1.6L14.4 7.5" />
    </svg>
  ),
  delivery: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 6.5h11v9h-11z" />
      <path d="M13.5 9.5H17l3 3v3h-6.5z" />
      <circle cx="6.5" cy="17.5" r="1.7" />
      <circle cx="17" cy="17.5" r="1.7" />
    </svg>
  ),
  support: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
      <path d="M4.5 13.5h2.5v5.5H5.5a1 1 0 0 1-1-1z" />
      <path d="M19.5 13.5H17v5.5h1.5a1 1 0 0 0 1-1z" />
      <path d="M19 19a4 4 0 0 1-4 3h-2" />
    </svg>
  ),
  return: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5.5v5h5" />
      <path d="M4.5 10.5a8 8 0 1 1-1 6" />
    </svg>
  ),
};

export default function PromotionsPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [activeSlide, setActiveSlide] = useState(0);

  const filteredCards = useMemo(() => {
    if (activeTab === "all") return promoCards;
    return promoCards.filter((card) => card.tag === activeTab);
  }, [activeTab]);

  const currentSlide = heroSlides[activeSlide];

  const goSlide = (direction) => {
    setActiveSlide((prev) => {
      const next = prev + direction;
      if (next < 0) return heroSlides.length - 1;
      if (next >= heroSlides.length) return 0;
      return next;
    });
  };

  return (
    <div className="page-wrap promotions-page">
      <nav className="promotions-breadcrumbs" aria-label="Хлебные крошки">
        <Link href="/">Главная</Link>
        <span>/</span>
        <span>Акции</span>
      </nav>

      <section className="promotions-featured">
        <article className="promotions-slider">
          <button
            type="button"
            className="promotions-slider__arrow promotions-slider__arrow--left"
            onClick={() => goSlide(-1)}
            aria-label="Предыдущая акция"
          >
            ‹
          </button>

          <div className="promotions-slider__stage">
            <img src={currentSlide.image} alt={currentSlide.title} />
            <Link
              href={currentSlide.href}
              className="promotions-slider__cta"
              aria-label="Перейти в каталог"
            >
              <span className="sr-only">Перейти в каталог</span>
            </Link>
          </div>

          <button
            type="button"
            className="promotions-slider__arrow promotions-slider__arrow--right"
            onClick={() => goSlide(1)}
            aria-label="Следующая акция"
          >
            ›
          </button>

          <div className="promotions-slider__dots" aria-label="Навигация по акциям">
            {heroSlides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                className={index === activeSlide ? "is-active" : ""}
                onClick={() => setActiveSlide(index)}
                aria-label={`Показать акцию ${index + 1}`}
              />
            ))}
          </div>
        </article>
      </section>

      <section className="promotions-tabs" aria-label="Фильтр акций">
        {promoTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={tab.id === activeTab ? "is-active" : ""}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </section>

      <section className="promotions-grid">
        {filteredCards.map((card) => (
          <article key={card.title} className="promotions-card">
            <div className="promotions-card__media">
              <img src={card.image} alt={card.title} />
              <span className="promotions-card__badge">{card.badge}</span>
            </div>
            <div className="promotions-card__body">
              <h3>{card.title}</h3>
              <p>{card.text}</p>
              <div className="promotions-card__date">{card.date}</div>
              <Link href={card.href} className="promotions-card__link">
                Подробнее
              </Link>
            </div>
          </article>
        ))}
      </section>

      <section className="promotions-brand-strip">
        <div className="promotions-brand-strip__head">
          <h2>Акции брендов</h2>
          <Link href="/brands">Все бренды</Link>
        </div>
        <div className="promotions-brand-strip__grid">
          {promoBrands.map((brand) => (
            <article key={brand.name} className="promotions-brand-card">
              <strong>{brand.name}</strong>
              <span>{brand.note}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="promotions-bottom">
        <article className="promotions-cta">
          <div className="promotions-cta__copy">
            <span>Не нашли нужную акцию?</span>
            <h2>Подберём выгодное предложение под вашу задачу</h2>
            <p>
              Оставьте запрос, и мы подберём лучшее предложение по фрезам,
              пластинам, державкам или оснастке.
            </p>
            <LeadForm
              className="promotions-cta__form"
              buttonLabel="Получить предложение"
              source="Акции"
            />
          </div>
          <div className="promotions-cta__visual">
            <img src="/images/promotions/kit-body.png" alt="Выгодное предложение" />
          </div>
        </article>

        <div className="promotions-benefits">
          {promoBenefits.map((item) => (
            <article key={item.title} className="promotions-benefits__item">
              <div className="promotions-benefits__icon" aria-hidden="true">
                {promoIcons[item.key]}
              </div>
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
