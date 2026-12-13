"use client";
import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { mergeGuestProgress } from "@/client/guest-progress";

export default function LoginPage() {
  const router = useRouter(); const params = useSearchParams(); const [mode, setMode] = useState<"login" | "register">("login"); const [error, setError] = useState(params.get("error") === "google" ? "Не удалось войти через Google. Попробуйте email." : ""); const [pending, setPending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setError(""); const values = new FormData(event.currentTarget);
    const response = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: values.get("email"), password: values.get("password") }) });
    setPending(false); const body = await response.json().catch(() => ({})); if (!response.ok) { setError(body.error ?? "Не удалось выполнить действие. Проверьте переменные Netlify и повторите попытку."); return; }
    await mergeGuestProgress(); router.push(body.role === "ADMIN" ? "/admin" : "/dashboard"); router.refresh();
  }
  const registering = mode === "register";
  return <main className="auth-page"><section className="auth-intro"><a className="auth-logo" href="/">Тарих <i>ЕНТ</i></a><p className="eyebrow">ПОДГОТОВКА К ЕНТ</p><h1>Учитесь системно.<br /><em>Сдавайте уверенно.</em></h1><p>Ваши попытки, ошибки и рекомендации хранятся в личном кабинете.</p><div className="auth-points"><span>✓ Тренировки по темам</span><span>✓ Разбор каждого ответа</span><span>✓ Прогресс на любом устройстве</span></div></section><section className="auth-panel"><div className="auth-tabs"><button className={!registering ? "active" : ""} onClick={() => { setMode("login"); setError(""); }}>Войти</button><button className={registering ? "active" : ""} onClick={() => { setMode("register"); setError(""); }}>Регистрация</button></div><form className="auth-form" onSubmit={submit}><p className="eyebrow">{registering ? "НОВЫЙ АККАУНТ" : "С ВОЗВРАЩЕНИЕМ"}</p><h2>{registering ? "Создайте аккаунт" : "Войдите в кабинет"}</h2><p className="auth-subtitle">{registering ? "Это займёт меньше минуты." : "Продолжите с того места, где остановились."}</p><label>Email<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label><label>Пароль<input name="password" type="password" autoComplete={registering ? "new-password" : "current-password"} minLength={10} placeholder={registering ? "Минимум 10 символов" : "Ваш пароль"} required /></label>{error && <p role="alert" className="error">{error}</p>}<button className="wide-button" disabled={pending}>{pending ? "Пожалуйста, подождите…" : registering ? "Создать аккаунт →" : "Войти →"}</button>{!registering && <a className="google-login" href="/api/auth/google">Продолжить с Google</a>}<p className="auth-switch">{registering ? "Уже есть аккаунт?" : "Впервые здесь?"} <button type="button" onClick={() => setMode(registering ? "login" : "register")}>{registering ? "Войти" : "Создать аккаунт"}</button></p></form></section></main>;
}

