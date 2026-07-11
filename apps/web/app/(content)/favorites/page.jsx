"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAllProducts } from "../../../lib/catalog-data";
import { getStoredFavorites } from "../../../lib/favorites";
import { addCartItem } from "../../../lib/cart";
import FavoriteButton from "../../../components/FavoriteButton";

function formatRub(value) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    minimumFractionDigits: 2,
  }).format(value || 0);
}

export default function FavoritesPage() {
  const [slugs, setSlugs] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setSlugs(getStoredFavorites());
    sync();
    setReady(true);
    window.addEventListener("dpt-favorites-change", sync);
    return () => window.removeEventListener("dpt-favorites-change", sync);
  }, []);

  const products = getAllProducts().filter((item) => slugs.includes(item.slug));

  if (!ready) return null;

  if (!products.length) {
    return (
      <div className="page-wrap">
        <section className="panel-card empty-state">
          <h1>Избранное</h1>
          <p>
            Пока здесь пусто. Нажмите на сердечко на карточке товара, чтобы сохранить его
            для быстрого возврата к подбору.
          </p>
          <Link href="/catalog" className="primary-button">
            Перейти в каталог
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="page-wrap favorites-page">
      <nav className="promotions-breadcrumbs" aria-label="Хлебные крошки">
        <Link href="/">Главная</Link>
        <span>/</span>
        <span>Избранное</span>
      </nav>

      <div className="favorites-head">
        <h1>Избранное</h1>
        <span>{products.length} тов.</span>
      </div>

      <div className="favorites-grid">
        {products.map((item) => {
          const variant = item.variants?.[0];
          const price = variant?.price || item.priceMin;

          return (
            <article key={item.slug} className="product-card">
              <FavoriteButton slug={item.slug} className="favorite-button--card" />
              <Link href={`/product/${item.slug}`} className="product-card__image">
                <img src={item.image} alt={item.name} />
              </Link>
              <div className="product-card__body">
                <h3>{item.name}</h3>
                <div className={`stock-badge ${item.stockStatus}`}>{item.stockLabel}</div>
                <div className="price-block">
                  <strong>{formatRub(price)}</strong>
                  <span>за 1 шт.</span>
                </div>
                <div className="product-actions product-actions--details">
                  <Link href={`/product/${item.slug}`} className="secondary-button">
                    Подробнее
                  </Link>
                </div>
                <div className="product-actions">
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() =>
                      addCartItem({
                        slug: item.slug,
                        sku: item.sku,
                        name: item.name,
                        image: item.image,
                        quantity: 1,
                        price,
                        variantId: variant?.id || `${item.slug}-default`,
                        variantLabel: variant?.label || "",
                        stockLabel: item.stockLabel,
                      })
                    }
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
  );
}
