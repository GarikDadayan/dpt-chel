"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function HomeHeroSlider({ slides }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!slides?.length || slides.length === 1) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides]);

  const activeSlide = slides[activeIndex];

  const goPrev = () => setActiveIndex((current) => (current - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((current) => (current + 1) % slides.length);

  return (
    <section className="home-hero">
      <img className="home-hero__bg" src={activeSlide.image} alt={activeSlide.alt || ""} />
      <button className="home-hero__arrow home-hero__arrow--left" type="button" aria-label="Назад" onClick={goPrev}>
        ‹
      </button>
      <div className="home-hero__copy">
        <span className="home-hero__eyebrow">{activeSlide.eyebrow}</span>
        <h1>{activeSlide.title}</h1>
        <p>{activeSlide.text}</p>
        <Link href={activeSlide.href} className="primary-button">
          {activeSlide.cta}
        </Link>
      </div>
      <button className="home-hero__arrow home-hero__arrow--right" type="button" aria-label="Вперёд" onClick={goNext}>
        ›
      </button>
      <div className="home-hero__dots">
        {slides.map((slide, index) => (
          <button
            key={slide.href + slide.title}
            type="button"
            className={index === activeIndex ? "is-active" : ""}
            aria-label={`Слайд ${index + 1}`}
            onClick={() => setActiveIndex(index)}
          />
        ))}
      </div>
    </section>
  );
}
