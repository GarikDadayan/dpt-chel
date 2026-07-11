"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { addCartItem } from "../lib/cart";
import FavoriteButton from "./FavoriteButton";

function formatRub(value) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    minimumFractionDigits: 2,
  }).format(value || 0);
}

export default function ProductDetailClient({ product }) {
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants?.[0]?.id || "");
  const [quantity, setQuantity] = useState(1);

  const selectedVariant = useMemo(
    () => product.variants?.find((item) => item.id === selectedVariantId) || product.variants?.[0],
    [product.variants, selectedVariantId]
  );

  const total = (selectedVariant?.price || product.priceMin || 0) * quantity;

  const handleAddToCart = () => {
    addCartItem({
      slug: product.slug,
      sku: selectedVariant?.sku || product.sku,
      name: product.name,
      image: product.image,
      quantity,
      price: selectedVariant?.price || product.priceMin,
      variantId: selectedVariant?.id || `${product.slug}-default`,
      variantLabel: selectedVariant?.label || "",
      stockLabel: product.stockLabel,
    });
  };

  return (
    <div className="page-wrap">
      <section className="product-detail">
        <div className="panel-card product-detail__gallery">
          <FavoriteButton slug={product.slug} className="favorite-button--card" />
          <img src={product.image} alt={product.name} />
        </div>
        <div className="panel-card product-detail__info">
          <div className="catalog-breadcrumbs">
            <Link href="/">Главная</Link>
            <span>/</span>
            <Link href="/catalog">Каталог</Link>
            <span>/</span>
            <span>{product.subcategory}</span>
          </div>
          <h1>{product.name}</h1>
          <div className={`stock-badge ${product.stockStatus}`}>{product.stockLabel}</div>
          <p className="product-detail__summary">
            {product.shortDescription || product.description}
          </p>
          <div className="price-block price-block--detail">
            <strong>{formatRub(selectedVariant?.price || product.priceMin)}</strong>
            <span>Артикул: {product.sku}</span>
            <small>Итого: {formatRub(total)}</small>
          </div>

          <div className="product-detail__controls">
            <label className="variant-field">
              <span>Выберите вариант</span>
              <select
                value={selectedVariantId}
                onChange={(event) => setSelectedVariantId(event.target.value)}
              >
                {product.variants?.map((variant) => (
                  <option key={variant.id} value={variant.id}>
                    {variant.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="product-actions product-actions--details">
              <Link href="/catalog" className="secondary-button">
                Назад в каталог
              </Link>
            </div>

            <div className="product-actions product-actions--purchase">
              <div className="qty-control">
                <button type="button" onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}>
                  −
                </button>
                <span>{quantity}</span>
                <button type="button" onClick={() => setQuantity((prev) => prev + 1)}>
                  +
                </button>
              </div>
              <button type="button" className="primary-button" onClick={handleAddToCart}>
                В корзину
              </button>
            </div>
          </div>

          <div className="product-detail__meta-grid">
            <div className="product-detail__meta-card">
              <strong>Бренд</strong>
              <span>{product.brand || "D&P Tools"}</span>
            </div>
            <div className="product-detail__meta-card">
              <strong>Категория</strong>
              <span>{product.topCategory}</span>
            </div>
            <div className="product-detail__meta-card">
              <strong>Подкатегория</strong>
              <span>{product.subcategory}</span>
            </div>
          </div>

          <details className="product-detail__details">
            <summary>Описание и характеристики</summary>
            <p>{product.description}</p>
          </details>
        </div>
      </section>
    </div>
  );
}
