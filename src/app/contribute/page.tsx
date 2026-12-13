"use client";
import { FormEvent, useEffect, useState } from "react";

type Topic = { id: string; titleRu: string; category: { titleRu: string } };

export default function ContributePage() {
  const [topics, setTopics] = useState<Topic[]>([]); const [message, setMessage] = useState(""); const [sending, setSending] = useState(false);
  useEffect(() => { void fetch("/api/catalog/topics").then((response) => response.ok ? response.json() : []).then(setTopics); }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSending(true); setMessage(""); const form = new FormData(event.currentTarget);
    const options = ["correct", "wrong1", "wrong2", "wrong3"].map((name, index) => ({ id: `option-${index}`, contentRu: String(form.get(name) ?? "").trim(), isCorrect: index === 0 }));
    const response = await fetch("/api/questions/suggest", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ topicId: form.get("topicId"), type: "SINGLE_CHOICE", difficulty: form.get("difficulty"), textRu: form.get("textRu"), explanationRu: form.get("explanationRu"), tags: ["community"], payload: { kind: "SINGLE_CHOICE", options } }) });
    const data = await response.json().catch(() => ({})); setSending(false);
    if (!response.ok) { setMessage(response.status === 401 ? "Сначала войдите или зарегистрируйтесь." : data.error ?? "Не удалось отправить вопрос."); return; }
    event.currentTarget.reset(); setMessage(data.message);
  }
  return <main className="contribute"><p className="eyebrow">СООБЩЕСТВО</p><h1>Добавить свой вопрос</h1><p className="lead">Создавайте вопросы по темам ЕНТ. После проверки администратором они пополнят общий банк.</p><form className="form" onSubmit={submit}><label>Тема<select name="topicId" required><option value="">Выберите тему</option>{topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.category.titleRu} → {topic.titleRu}</option>)}</select></label><label>Сложность<select name="difficulty" defaultValue="MEDIUM"><option value="EASY">Лёгкая</option><option value="MEDIUM">Средняя</option><option value="HARD">Сложная</option></select></label><label>Вопрос<textarea name="textRu" minLength={10} maxLength={4000} rows={4} required placeholder="Например: В каком году..." /></label><label>Правильный ответ<input name="correct" required /></label><label>Неверный вариант 1<input name="wrong1" required /></label><label>Неверный вариант 2<input name="wrong2" required /></label><label>Неверный вариант 3<input name="wrong3" required /></label><label>Краткое объяснение<textarea name="explanationRu" minLength={10} rows={3} required /></label><button disabled={sending}>{sending ? "Отправляем…" : "Отправить на проверку"}</button>{message && <p className={message.includes("Спасибо") ? "notice" : "error"} role="status">{message}</p>}</form></main>;
}
