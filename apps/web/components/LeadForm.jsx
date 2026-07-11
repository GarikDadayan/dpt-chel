"use client";

import { useState } from "react";
import { submitLead, whatsappHref } from "../lib/submit-lead";

export default function LeadForm({
  className = "",
  buttonClassName = "",
  buttonLabel = "Отправить",
  showAgree = false,
  source = "Сайт",
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState(""); // honeypot
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | done | failed

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!name.trim() || (!phone.trim() && !email.trim())) {
      setError("Укажите имя и телефон или e-mail.");
      return;
    }
    if (showAgree && !agree) {
      setError("Подтвердите согласие с политикой конфиденциальности.");
      return;
    }
    setError("");
    setStatus("sending");

    try {
      await submitLead({
        source,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        message: message.trim(),
        company_website: company,
      });
      setStatus("done");
    } catch (submitError) {
      setError(submitError.message);
      setStatus("failed");
    }
  };

  if (status === "done") {
    return (
      <div className="lead-form__success">
        <div className="lead-form__success-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 12.5 4.5 4.5L19 7" />
          </svg>
        </div>
        <h3>Заявка отправлена!</h3>
        <p>Спасибо, {name.trim() || "друг"}. Мы свяжемся с вами в ближайшее время.</p>
      </div>
    );
  }

  const waLines = [
    `Заявка с сайта D&P Tools — ${source}`,
    `Имя: ${name.trim()}`,
    phone.trim() ? `Телефон: ${phone.trim()}` : null,
    email.trim() ? `E-mail: ${email.trim()}` : null,
    message.trim() ? `Сообщение: ${message.trim()}` : null,
  ];

  return (
    <form className={className} onSubmit={handleSubmit} noValidate>
      <input
        type="text"
        placeholder="Ваше имя *"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <input
        type="tel"
        placeholder="Телефон *"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
      />
      <input
        type="email"
        placeholder="E-mail"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <textarea
        placeholder="Сообщение"
        rows={5}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
      />
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="lead-form__hp"
        value={company}
        onChange={(event) => setCompany(event.target.value)}
      />
      {showAgree ? (
        <label className="contacts-form__agree">
          <input
            type="checkbox"
            checked={agree}
            onChange={(event) => setAgree(event.target.checked)}
          />
          <span>
            Я согласен с{" "}
            <a href="/privacy-policy">политикой конфиденциальности</a>
          </span>
        </label>
      ) : null}
      {error ? <p className="lead-form__error">{error}</p> : null}
      {status === "failed" ? (
        <a
          className="lead-form__fallback"
          href={whatsappHref(waLines)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Написать в WhatsApp
        </a>
      ) : null}
      <button type="submit" className={buttonClassName} disabled={status === "sending"}>
        {status === "sending" ? "Отправляем…" : buttonLabel}
      </button>
    </form>
  );
}
