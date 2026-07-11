"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { addCartItem } from "../lib/cart";
import FavoriteButton from "./FavoriteButton";

const pageSizes = [24, 48, 96];

const CATEGORY_IMAGE_MAP = {
  tochenie: "/images/home/tochenie.png",
  "obrabotka-otverstiy": "/images/home/obrabotka.png",
  frezerovanie: "/images/home/frezerovanie.png",
  "osnastka-dlya-stankov": "/images/home/osnastka.png",
  "spetsialnyy-instrument": "/images/home/spec.png",
};

function normalizeBrandName(value = "") {
  return value.replaceAll("D&amp;amp;P", "D&P").replaceAll("D&amp;P", "D&P");
}

function formatRub(value) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    minimumFractionDigits: 2,
  }).format(value || 0);
}

function buildSubcategories(categories, currentCategory) {
  const found = categories.find((item) => item.slug === currentCategory);
  return found?.subcategories || [];
}

export default function CatalogShell({
  initialData,
  pageTitle = "Каталог",
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [subcategory, setSubcategory] = useState(searchParams.get("subcategory") || "");
  const [brand, setBrand] = useState(searchParams.get("brand") || "");
  const [availability, setAvailability] = useState(searchParams.get("availability") || "");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "popular");
  const [pageSize, setPageSize] = useState(24);
  const [view, setView] = useState("grid");
  const [qty, setQty] = useState({});
  const [selectedVariant, setSelectedVariant] = useState({});

  const topCategories = initialData.topCategories;
  const brands = useMemo(
    () => initialData.brands.map((item) => normalizeBrandName(item)),
    [initialData.brands]
  );
  const subcategories = useMemo(
    () => buildSubcategories(topCategories, category),
    [topCategories, category]
  );
  const categoryCards = useMemo(
    () =>
      topCategories.map((item) => ({
        ...item,
        cardImage: CATEGORY_IMAGE_MAP[item.slug] || item.image,
      })),
    [topCategories]
  );

  useEffect(() => {
    setCategory(searchParams.get("category") || "");
    setSubcategory(searchParams.get("subcategory") || "");
    setBrand(searchParams.get("brand") || "");
    setAvailability(searchParams.get("availability") || "");
    setSearch(searchParams.get("search") || "");
    setSort(searchParams.get("sort") || "popular");
  }, [searchParams]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (subcategory) params.set("subcategory", subcategory);
    if (brand) params.set("brand", brand);
    if (availability) params.set("availability", availability);
    if (search.trim()) params.set("search", search.trim());
    if (sort !== "popular") params.set("sort", sort);
    router.replace(params.toString() ? `/catalog?${params.toString()}` : "/catalog", {
      scroll: false,
    });
  }, [router, category, subcategory, brand, availability, search, sort]);

  useEffect(() => {
    setFiltersOpen(false);
  }, [category, subcategory, brand, availability, sort]);

  const filtered = useMemo(() => {
    let data = [...initialData.products];
    if (category) data = data.filter((item) => item.topCategory === category);
    if (subcategory) data = data.filter((item) => item.subcategory === subcategory);
    if (brand) data = data.filter((item) => normalizeBrandName(item.brand) === brand);
    if (availability) data = data.filter((item) => item.stockStatus === availability);
    if (search.trim()) {
      const needle = search.toLowerCase();
      data = data.filter((item) =>
        [item.name, item.sku, item.brand, item.subcategory].join(" ").toLowerCase().includes(needle)
      );
    }
    if (sort === "price-asc") data.sort((a, b) => a.priceMin - b.priceMin);
    if (sort === "price-desc") data.sort((a, b) => b.priceMin - a.priceMin);
    if (sort === "name") data.sort((a, b) => a.name.localeCompare(b.name, "ru"));
    return data;
  }, [initialData.products, category, subcategory, brand, availability, search, sort]);

  const items = useMemo(() => filtered.slice(0, pageSize), [filtered, pageSize]);

  const changeQty = (slug, delta) => {
    setQty((prev) => {
      const next = Math.max(1, (prev[slug] || 1) + delta);
      return { ...prev, [slug]: next };
    });
  };

  const handleAddToCart = (item, variant, quantity) => {
    addCartItem({
      slug: item.slug,
      sku: item.sku,
      name: item.name,
      image: item.image,
      quantity,
      price: variant?.price || item.priceMin,
      variantId: variant?.id || `${item.slug}-default`,
      variantLabel: variant?.label || "",
      stockLabel: item.stockLabel,
    });
  };

  return (
    <section className="catalog-page">
      <button
        type="button"
        className={`catalog-mobile-backdrop ${filtersOpen ? "is-open" : ""}`}
        aria-hidden={!filtersOpen}
        onClick={() => setFiltersOpen(false)}
      />
      <aside className={`catalog-sidebar ${filtersOpen ? "is-open" : ""}`}>
        <div className="panel-card filter-panel">
          <div className="filter-panel__head">
            <h2>Подбор инструмента</h2>
            <button
              type="button"
              onClick={() => {
                setCategory("");
                setSubcategory("");
                setBrand("");
                setAvailability("");
                setSearch("");
              }}
            >
              Сбросить всё
            </button>
          </div>
          <div className="filter-group">
            <h3>Категории</h3>
            {topCategories.map((item) => (
              <label key={item.slug} className="check-row">
                <input
                  type="radio"
                  name="category"
                  checked={category === item.slug}
                  onChange={() => {
                    const nextCategory = item.slug === category ? "" : item.slug;
                    setCategory(nextCategory);
                    setSubcategory("");
                  }}
                />
                <span>{item.name}</span>
                <strong>{item.productCount}</strong>
              </label>
            ))}
          </div>
          <div className="filter-group">
            <h3>Подкатегории</h3>
            {subcategories.length ? (
              subcategories.map((item) => (
                <label key={item.slug} className="check-row">
                  <input
                    type="radio"
                    name="subcategory"
                    checked={subcategory === item.name}
                    onChange={() => setSubcategory(item.name === subcategory ? "" : item.name)}
                  />
                  <span>{item.name}</span>
                  <strong>{item.productCount}</strong>
                </label>
              ))
            ) : (
              <p className="muted-copy">Выберите основную категорию, чтобы увидеть подкатегории.</p>
            )}
          </div>
          <div className="filter-group">
            <h3>Производитель</h3>
              <select value={brand} onChange={(event) => setBrand(event.target.value)}>
              <option value="">Выберите производителя</option>
              {brands.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <h3>Наличие</h3>
            <label className="check-row">
              <input
                type="radio"
                name="availability"
                checked={availability === "in-stock"}
                onChange={() => setAvailability(availability === "in-stock" ? "" : "in-stock")}
              />
              <span>Только в наличии</span>
            </label>
            <label className="check-row">
              <input
                type="radio"
                name="availability"
                checked={availability === "preorder"}
                onChange={() => setAvailability(availability === "preorder" ? "" : "preorder")}
              />
              <span>Под заказ</span>
            </label>
          </div>
          <div className="filter-group">
            <h3>Поиск</h3>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Артикул, бренд или название"
            />
          </div>
          <button
            type="button"
            className="primary-button wide-button"
            onClick={() => setFiltersOpen(false)}
          >
            Показать товары: {filtered.length}
          </button>
        </div>
      </aside>

      <div className="catalog-main">
        <div className="catalog-intro">
          <div className="catalog-breadcrumbs">Главная / {pageTitle}</div>
          <div className="catalog-top">
            <div>
              <h1>{pageTitle}</h1>
              <p>Современный B2B-каталог для быстрого подбора инструмента и оснастки.</p>
            </div>
          </div>
        </div>

        <div className="catalog-mobile-controls">
          <button type="button" className="secondary-button" onClick={() => setFiltersOpen(true)}>
            Фильтры
          </button>
          <span>Найдено: {filtered.length}</span>
        </div>

        <div className="category-card-grid">
          {categoryCards.map((item) => (
            <button
              key={item.slug}
              type="button"
              className={`category-card ${category === item.slug ? "is-active" : ""}`}
              onClick={() => {
                const nextCategory = item.slug === category ? "" : item.slug;
                setCategory(nextCategory);
                setSubcategory("");
              }}
            >
              <img src={item.cardImage} alt={item.name} />
              <h3>{item.name}</h3>
              <p>{item.productCount} товаров</p>
            </button>
          ))}
        </div>

        <div className="catalog-toolbar">
          <div className="catalog-toolbar__left">
            <button
              type="button"
              className={view === "grid" ? "toolbar-toggle is-active" : "toolbar-toggle"}
              onClick={() => setView("grid")}
            >
              Сетка
            </button>
            <button
              type="button"
              className={view === "list" ? "toolbar-toggle is-active" : "toolbar-toggle"}
              onClick={() => setView("list")}
            >
              Список
            </button>
            <span>Найдено товаров: {filtered.length}</span>
          </div>
          <div className="catalog-toolbar__right">
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="popular">Популярные</option>
              <option value="price-asc">По цене ↑</option>
              <option value="price-desc">По цене ↓</option>
              <option value="name">По названию</option>
            </select>
            <select value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))}>
              {pageSizes.map((size) => (
                <option key={size} value={size}>
                  {size} на странице
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={`product-grid ${view === "list" ? "product-grid--list" : ""}`}>
          {items.map((item) => {
            const variant = item.variants.find((v) => v.id === selectedVariant[item.slug]) || item.variants[0];
            const quantity = qty[item.slug] || 1;
            const totalPrice = (variant?.price || item.priceMin) * quantity;

            return (
              <article key={`${item.slug}-${item.sku}`} className="product-card">
                <FavoriteButton slug={item.slug} className="favorite-button--card" />
                <div className="product-card__image">
                  <img src={item.image} alt={item.name} />
                </div>
                <div className="product-card__body">
                  <h3>{item.name}</h3>
                  <div className={`stock-badge ${item.stockStatus}`}>{item.stockLabel}</div>
                  <div className="price-block">
                    <strong>{formatRub(variant?.price || item.priceMin)}</strong>
                    <span>за 1 шт.</span>
                    <small>Итого: {formatRub(totalPrice)}</small>
                  </div>
                  <label className="variant-field">
                    <span>Выберите вариант</span>
                    <select
                      value={selectedVariant[item.slug] || variant.id}
                      onChange={(event) =>
                        setSelectedVariant((prev) => ({ ...prev, [item.slug]: event.target.value }))
                      }
                    >
                      {item.variants.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="product-actions product-actions--details">
                    <Link href={`/product/${item.slug}`} className="secondary-button">
                      Подробнее
                    </Link>
                  </div>
                  <div className="product-actions product-actions--purchase">
                    <div className="qty-control">
                      <button type="button" onClick={() => changeQty(item.slug, -1)}>
                        −
                      </button>
                      <span>{quantity}</span>
                      <button type="button" onClick={() => changeQty(item.slug, 1)}>
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="primary-button"
                      onClick={() => handleAddToCart(item, variant, quantity)}
                    >
                      В корзину
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
