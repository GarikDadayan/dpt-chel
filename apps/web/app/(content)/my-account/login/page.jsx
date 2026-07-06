"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getStoredUser, loginUser } from "../../../../lib/mock-auth";

const benefits = [
  { title: "Гарантия качества", text: "Только оригинальный инструмент", tone: "shield" },
  { title: "Быстрая доставка", text: "Доставляем по всей России", tone: "box" },
  { title: "Выгодные цены", text: "Лучшие предложения для клиентов", tone: "percent" },
];

export default function AccountLoginPage() {
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);

  useEffect(() => {
    if (getStoredUser()) {
      router.replace("/my-account");
    }
  }, [router]);

  const handleSubmit = (event) => {
    event.preventDefault();

    const user = loginUser({
      login,
      name: login || "Пользователь",
      remember,
    });

    window.dispatchEvent(new CustomEvent("dpt-auth-change", { detail: user }));
    router.push("/my-account");
  };

  return (
    <div className="page-wrap auth-page">
      <section className="auth-shell auth-shell--login">
        <div className="auth-shell__inner">
          <div className="auth-shell__crumbs">
            <Link href="/">Главная</Link>
            <span>—</span>
            <span>Вход в личный кабинет</span>
          </div>

          <div className="auth-shell__heading">
            <h1>Вход в личный кабинет</h1>
          </div>

          <form className="auth-card auth-card--compact" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="auth-login">E-mail или телефон</label>
              <div className="auth-input">
                <span className="auth-input__icon">◌</span>
                <input
                  id="auth-login"
                  type="text"
                  placeholder="Введите e-mail или телефон"
                  value={login}
                  onChange={(event) => setLogin(event.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="auth-password">Пароль</label>
              <div className="auth-input">
                <span className="auth-input__icon">◍</span>
                <input
                  id="auth-password"
                  type="password"
                  placeholder="Введите пароль"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <span className="auth-input__trail">◔</span>
              </div>
            </div>

            <div className="auth-row auth-row--between">
              <label className="auth-check">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                />
                <span>Запомнить меня</span>
              </label>
              <a href="#" className="auth-link">
                Забыли пароль?
              </a>
            </div>

            <button type="submit" className="auth-button auth-button--primary">
              Войти
            </button>

            <div className="auth-divider">
              <span>Нет аккаунта?</span>
            </div>

            <Link href="/my-account/register" className="auth-button auth-button--ghost">
              Зарегистрироваться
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
