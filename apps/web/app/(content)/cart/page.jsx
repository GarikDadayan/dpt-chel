"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  clearStoredCart,
  getCartTotal,
  getStoredCart,
  removeCartItem,
  updateCartItemQuantity,
} from "../../../lib/cart";

function formatRub(value) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    minimumFractionDigits: 2,
  }).format(value || 0);
}

export default function CartPage() {
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const syncCart = () => setCartItems(getStoredCart());
    syncCart();
    window.addEventListener("dpt-cart-change", syncCart);
    return () => window.removeEventListener("dpt-cart-change", syncCart);
  }, []);

  const total = useMemo(() => getCartTotal(cartItems), [cartItems]);

  const changeQty = (slug, variantId, delta) => {
    const current = cartItems.find((item) => item.slug === slug && item.variantId === variantId);
    if (!current) return;
    updateCartItemQuantity(slug, variantId, Math.max(1, current.quantity + delta));
    setCartItems(getStoredCart());
  };

  const removeItem = (slug, variantId) => {
    removeCartItem(slug, variantId);
    setCartItems(getStoredCart());
  };

  if (!cartItems.length) {
    return (
      <div className="page-wrap">
        <section className="panel-card empty-state">
          <h1>Корзина пуста</h1>
          <p>Добавьте товары из каталога, и они появятся здесь.</p>
          <Link href="/catalog" className="primary-button">
            Перейти в каталог
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="page-wrap">
      <section className="cart-page-grid">
        <div className="panel-card cart-page-main">
          <div className="cart-page__header">
            <div>
              <h1>Корзина</h1>
              <p>
                В вашей корзине {cartItems.length} {cartItems.length === 1 ? "позиция" : "позиции"} на сумму{" "}
                <strong>{formatRub(total)}</strong>
              </p>
            </div>
          </div>

          <div className="cart-table">
            <div className="cart-table__head">
              <span>Товар</span>
              <span>Цена</span>
              <span>Кол-во</span>
              <span>Сумма</span>
              <span></span>
            </div>
            {cartItems.map((item) => (
              <div key={`${item.slug}-${item.variantId}`} className="cart-table__row">
                <div className="cart-item-card">
                  <img src={item.image} alt={item.name} />
                  <div>
                    <strong>{item.name}</strong>
                    <span>Артикул: {item.sku}</span>
                    {item.variantLabel ? <small>{item.variantLabel}</small> : null}
                  </div>
                </div>
                <strong>{formatRub(item.price)}</strong>
                <div className="qty-control">
                  <button type="button" onClick={() => changeQty(item.slug, item.variantId, -1)}>
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button type="button" onClick={() => changeQty(item.slug, item.variantId, 1)}>
                    +
                  </button>
                </div>
                <strong>{formatRub(item.price * item.quantity)}</strong>
                <button
                  type="button"
                  className="secondary-button secondary-button--compact"
                  onClick={() => removeItem(item.slug, item.variantId)}
                >
                  Удалить
                </button>
              </div>
            ))}
          </div>

          <div className="cart-page__footer-actions">
            <Link href="/catalog" className="secondary-button">
              Продолжить покупки
            </Link>
            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                clearStoredCart();
                setCartItems([]);
              }}
            >
              Очистить корзину
            </button>
          </div>
        </div>

        <aside className="cart-page-side">
          <div className="panel-card cart-summary-card">
            <h2>Сумма корзины</h2>
            <div className="cart-summary-card__line cart-summary-card__line--total">
              <span>Итого</span>
              <strong>{formatRub(total)}</strong>
            </div>
            <Link href="/checkout" className="primary-button wide-button">
              Оформить заказ
            </Link>
          </div>

          <div className="panel-card cart-info-card">
            <h3>Быстрое оформление</h3>
            <p>Оформите заказ в 1 клик или создайте КП для согласования с менеджером.</p>
          </div>

          <div className="panel-card cart-info-card">
            <h3>Запросить счёт</h3>
            <p>Нужен счёт или коммерческое предложение? Отправим документы за 5–10 минут.</p>
            <Link href="/contacts" className="secondary-button">
              Отправить запрос
            </Link>
          </div>

          <div className="panel-card cart-info-card">
            <h3>Безопасная оплата</h3>
            <p>Мы работаем с юридическими и физическими лицами. Все платежи защищены.</p>
          </div>

          <div className="panel-card cart-info-card">
            <h3>Помощь специалиста</h3>
            <p>Если у вас возникли вопросы, менеджер с радостью вам поможет.</p>
          </div>
        </aside>
      </section>
    </div>
  );
}
