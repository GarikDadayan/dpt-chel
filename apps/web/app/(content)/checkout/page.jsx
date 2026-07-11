"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { clearStoredCart, getCartTotal, getStoredCart } from "../../../lib/cart";
import { addStoredOrder, getStoredProfile } from "../../../lib/account-store";
import { submitLead } from "../../../lib/submit-lead";
import { pushOrder } from "../../../lib/mock-auth";

function formatRub(value) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    minimumFractionDigits: 2,
  }).format(value || 0);
}

function nextOrderId() {
  return `#${Math.floor(10000 + Date.now() % 90000)}`;
}

export default function CheckoutPage() {
  const router = useRouter();
  const cartItems = useMemo(() => getStoredCart(), []);
  const profile = useMemo(() => getStoredProfile(), []);
  const total = useMemo(() => getCartTotal(cartItems), [cartItems]);
  const [form, setForm] = useState({
    fullName: profile.fullName || profile.displayName || "",
    phone: profile.phone || "",
    email: profile.email || "",
    city: "",
    address: profile.shippingAddress || profile.legalAddress || "",
    comment: "",
    payment: "Счёт для юр. лица",
    delivery: "Доставка по России",
  });
  const [submitted, setSubmitted] = useState(false);

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const placeOrder = async () => {
    if (!cartItems.length) return;

    const orderId = nextOrderId();
    const delivery = `${form.delivery}${form.city ? `, ${form.city}` : ""}`;

    const orderRecord = {
      id: orderId,
      createdAt: new Date().toISOString(),
      status: "Новый",
      total,
      itemsCount: cartItems.reduce((sum, item) => sum + item.quantity, 0),
      payment: form.payment,
      delivery,
      customer: {
        fullName: form.fullName,
        phone: form.phone,
        email: form.email,
        address: form.address,
        comment: form.comment,
      },
      items: cartItems,
    };

    addStoredOrder(orderRecord);
    pushOrder(orderRecord);

    // Notify the company (best effort — order is already stored locally).
    try {
      await submitLead({
        source: `Заказ ${orderId}`,
        name: form.fullName || "Клиент",
        phone: form.phone,
        email: form.email,
        message: form.comment,
        order: {
          items: cartItems.map((item) => ({
            title: item.name || item.title,
            quantity: item.quantity,
            price: formatRub(item.price),
          })),
          total: formatRub(total),
          payment: form.payment,
          delivery,
          address: form.address,
        },
      });
    } catch (error) {
      // Ignore delivery errors — the local order + phone/email are still captured.
    }

    clearStoredCart();
    setSubmitted(true);
    window.dispatchEvent(new CustomEvent("dpt-account-orders-change"));
  };

  if (submitted) {
    return (
      <div className="page-wrap">
        <section className="panel-card empty-state">
          <h1>Заказ оформлен</h1>
          <p>Спасибо. Ваш заказ сохранён в личном кабинете и готов к дальнейшей обработке.</p>
          <div className="checkout-success-actions">
            <Link href="/my-account#orders" className="primary-button">
              Перейти к заказам
            </Link>
            <Link href="/catalog" className="secondary-button">
              Вернуться в каталог
            </Link>
          </div>
        </section>
      </div>
    );
  }

  if (!cartItems.length) {
    return (
      <div className="page-wrap">
        <section className="panel-card empty-state">
          <h1>Оформление заказа</h1>
          <p>Корзина пока пуста. Добавьте товары перед оформлением.</p>
          <Link href="/catalog" className="primary-button">
            Перейти в каталог
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="page-wrap">
      <section className="checkout-page-grid">
        <div className="panel-card checkout-main">
          <div className="checkout-main__head">
            <h1>Оформление заказа</h1>
            <p>Проверьте контактные данные, способ оплаты и адрес доставки.</p>
          </div>

          <div className="checkout-form-grid">
            <label>
              <span>ФИО</span>
              <input value={form.fullName} onChange={(e) => updateField("fullName", e.target.value)} placeholder="Иванов Иван Иванович" />
            </label>
            <label>
              <span>Телефон</span>
              <input value={form.phone} onChange={(e) => updateField("phone", e.target.value)} placeholder="+7-963-084-47-86" />
            </label>
            <label>
              <span>E-mail</span>
              <input type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} placeholder="info@dpt-ural.ru" />
            </label>
            <label>
              <span>Город</span>
              <input value={form.city} onChange={(e) => updateField("city", e.target.value)} placeholder="Челябинск" />
            </label>
            <label className="checkout-form-grid__wide">
              <span>Адрес</span>
              <input value={form.address} onChange={(e) => updateField("address", e.target.value)} placeholder="Россия, Челябинская обл, г.Челябинск, ул Косарева, д 75, офис 18" />
            </label>
            <label>
              <span>Способ оплаты</span>
              <select value={form.payment} onChange={(e) => updateField("payment", e.target.value)}>
                <option>Счёт для юр. лица</option>
                <option>Безналичный расчёт</option>
                <option>Оплата при согласовании</option>
              </select>
            </label>
            <label>
              <span>Способ доставки</span>
              <select value={form.delivery} onChange={(e) => updateField("delivery", e.target.value)}>
                <option>Доставка по России</option>
                <option>Самовывоз</option>
                <option>Транспортная компания</option>
              </select>
            </label>
            <label className="checkout-form-grid__wide">
              <span>Комментарий к заказу</span>
              <textarea
                rows="4"
                value={form.comment}
                onChange={(e) => updateField("comment", e.target.value)}
                placeholder="Укажите пожелания к счёту, срокам, документам или доставке"
              />
            </label>
          </div>
        </div>

        <aside className="checkout-side">
          <div className="panel-card checkout-summary">
            <h2>Ваш заказ</h2>
            <div className="checkout-summary__list">
              {cartItems.map((item) => (
                <div key={`${item.slug}-${item.variantId}`} className="checkout-summary__item">
                  <div>
                    <strong>{item.name}</strong>
                    <span>
                      {item.quantity} x {formatRub(item.price)}
                    </span>
                  </div>
                  <b>{formatRub(item.price * item.quantity)}</b>
                </div>
              ))}
            </div>
            <div className="checkout-summary__total">
              <span>Итого</span>
              <strong>{formatRub(total)}</strong>
            </div>
            <button type="button" className="primary-button wide-button" onClick={placeOrder}>
              Подтвердить заказ
            </button>
            <Link href="/cart" className="secondary-button wide-button">
              Вернуться в корзину
            </Link>
          </div>
        </aside>
      </section>
    </div>
  );
}
