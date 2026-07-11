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

export default function AccountRegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordRepeat, setPasswordRepeat] = useState("");
  const [acceptPolicy, setAcceptPolicy] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (getStoredUser()) {
      router.replace("/my-account");
    }
  }, [router]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!acceptPolicy) {
      setError("Подтвердите согласие с политикой конфиденциальности.");
      return;
    }
    if (password.length < 6) {
      setError("Пароль должен быть не короче 6 символов.");
      return;
    }
    if (password !== passwordRepeat) {
      setError("Пароли не совпадают.");
      return;
    }

    setError("");
    setSending(true);
    try {
      await registerUser({ name: name.trim(), email: email.trim(), password });
      router.push("/my-account");
    } catch (submitError) {
      setError(submitError.message);
      setSending(false);
    }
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

            {error ? <p className="lead-form__error">{error}</p> : null}
            <button type="submit" className="auth-button auth-button--primary" disabled={sending}>
              {sending ? "Создаём аккаунт…" : "Создать аккаунт"}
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
