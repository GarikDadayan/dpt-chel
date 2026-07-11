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

const authIcons = {
  shield: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3.5 5 6v5.5c0 4.3 3 7.4 7 8.9 4-1.5 7-4.6 7-8.9V6z" />
      <path d="m9.2 12 2 2 3.6-3.8" />
    </svg>
  ),
  box: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 6.5h11v9h-11z" />
      <path d="M13.5 9.5H17l3 3v3h-6.5z" />
      <circle cx="6.5" cy="17.5" r="1.7" />
      <circle cx="17" cy="17.5" r="1.7" />
    </svg>
  ),
  percent: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 18 12-12" />
      <circle cx="7.5" cy="7.5" r="2.1" />
      <circle cx="16.5" cy="16.5" r="2.1" />
    </svg>
  ),
};

export default function AccountLoginPage() {
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (getStoredUser()) {
      router.replace("/my-account");
    }
  }, [router]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!login.trim() || !password) {
      setError("Введите e-mail (или телефон) и пароль.");
      return;
    }

    setError("");
    setSending(true);
    try {
      await loginUser({ login: login.trim(), password });
      router.push("/my-account");
    } catch (submitError) {
      setError(submitError.message);
      setSending(false);
    }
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

            {error ? <p className="lead-form__error">{error}</p> : null}
            <button type="submit" className="auth-button auth-button--primary" disabled={sending}>
              {sending ? "Входим…" : "Войти"}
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
              <span className={`auth-benefit-card__icon auth-benefit-card__icon--${benefit.tone}`} aria-hidden="true">
                {authIcons[benefit.tone]}
              </span>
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
