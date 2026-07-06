"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getStoredUser, registerUser } from "../../../../lib/mock-auth";

const benefits = [
  { title: "Гарантия качества", text: "Только оригинальный инструмент", tone: "shield" },
  { title: "Быстрая доставка", text: "Доставляем по всей России", tone: "box" },
  { title: "Выгодные цены", text: "Лучшие предложения для клиентов", tone: "percent" },
];

export default function AccountRegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordRepeat, setPasswordRepeat] = useState("");
  const [acceptPolicy, setAcceptPolicy] = useState(true);

  useEffect(() => {
    if (getStoredUser()) {
      router.replace("/my-account");
    }
  }, [router]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!acceptPolicy || password !== passwordRepeat) return;

    const user = registerUser({ name, email });
    window.dispatchEvent(new CustomEvent("dpt-auth-change", { detail: user }));
    router.push("/my-account");
  };

  return (
    <div className="page-wrap auth-page">
      <section className="auth-shell auth-shell--register">
        <div className="auth-shell__inner">
          <div className="auth-shell__crumbs">
            <Link href="/">Главная</Link>
            <span>—</span>
            <span>Регистрация</span>
          </div>

          <div className="auth-shell__heading">
            <h1>Регистрация</h1>
          </div>

          <form className="auth-card auth-card--compact" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="register-email">E-mail</label>
              <div className="auth-input">
                <span className="auth-input__icon">✉</span>
                <input
                  id="register-email"
                  type="email"
                  placeholder="Введите ваш e-mail"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="register-name">Имя</label>
              <div className="auth-input">
                <span className="auth-input__icon">◌</span>
                <input
                  id="register-name"
                  type="text"
                  placeholder="Введите имя"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="register-password">Пароль</label>
              <div className="auth-input">
                <span className="auth-input__icon">◍</span>
                <input
                  id="register-password"
                  type="password"
                  placeholder="Введите пароль"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <span className="auth-input__trail">◔</span>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="register-password-repeat">Повторите пароль</label>
              <div className="auth-input">
                <span className="auth-input__icon">◍</span>
                <input
                  id="register-password-repeat"
                  type="password"
                  placeholder="Повторите пароль"
                  value={passwordRepeat}
                  onChange={(event) => setPasswordRepeat(event.target.value)}
                  required
                />
                <span className="auth-input__trail">◔</span>
              </div>
            </div>

            <label className="auth-check auth-check--multiline">
              <input
                type="checkbox"
                checked={acceptPolicy}
                onChange={(event) => setAcceptPolicy(event.target.checked)}
              />
              <span>
                Я согласен на обработку{" "}
                <a href="#" className="auth-link">
                  персональных данных
                </a>
              </span>
            </label>

            <button type="submit" className="auth-button auth-button--primary">
              Создать аккаунт
            </button>

            <div className="auth-divider">
              <span>Уже есть аккаунт?</span>
            </div>

            <Link href="/my-account/login" className="auth-button auth-button--ghost">
              Войти
            </Link>
          </form>
        </div>

        <div className="auth-benefits">
          {benefits.map((benefit) => (
            <article key={benefit.title} className="auth-benefit-card">
              <span className={`auth-benefit-card__icon auth-benefit-card__icon--${benefit.tone}`} />
              <div>
                <h3>{benefit.title}</h3>
                <p>{benefit.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
