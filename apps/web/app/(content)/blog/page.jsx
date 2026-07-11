"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { blogCategories, blogPosts } from "../../../lib/blog-data";

const topicCards = [
  { title: "Полезные советы", text: "Техники и рекомендации" },
  { title: "Обзоры инструмента", text: "Разбор характеристик и новинок" },
  { title: "Технологии обработки", text: "Современные методы и подходы" },
  { title: "Материалы", text: "Всё о металлах и сплавах" },
  { title: "Новости и события", text: "Новости компании и индустрии" },
];

export default function BlogPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Все категории");

  const filtered = useMemo(() => {
    let posts = blogPosts;
    if (category !== "Все категории") {
      posts = posts.filter((post) => post.category === category);
    }
    const query = search.trim().toLowerCase();
    if (query) {
      posts = posts.filter((post) =>
        `${post.title} ${post.excerpt} ${post.category}`.toLowerCase().includes(query)
      );
    }
    return posts;
  }, [search, category]);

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
          <button
            key={item.title}
            type="button"
            className={`blog-topic-card ${category === item.title ? "is-active" : ""}`}
            onClick={() => setCategory(category === item.title ? "Все категории" : item.title)}
          >
            <h2>{item.title}</h2>
            <p>{item.text}</p>
          </button>
        ))}
      </section>

      <section className="blog-toolbar">
        <label className="blog-search">
          <input
            type="text"
            placeholder="Поиск по статьям"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <span>⌕</span>
        </label>

        <label className="blog-select">
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {["Все категории", ...blogCategories].map((tab) => (
              <option key={tab} value={tab}>
                {tab}
              </option>
            ))}
          </select>
          <span>⌄</span>
        </label>
      </section>

      {filtered.length ? (
        <section className="blog-grid">
          {filtered.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="blog-card">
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
                <span className="blog-card__more">Читать статью →</span>
              </div>
            </Link>
          ))}
        </section>
      ) : (
        <section className="panel-card empty-state">
          <h2>Ничего не найдено</h2>
          <p>Попробуйте изменить запрос или выбрать другую категорию.</p>
        </section>
      )}
    </div>
  );
}
