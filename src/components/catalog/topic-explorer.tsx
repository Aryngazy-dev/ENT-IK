"use client";
import { useEffect, useMemo, useState } from "react";

type Topic = { id: string; titleRu: string; titleKk: string | null; category: { titleRu: string }; _count: { questions: number } };
const icons = ["🏺", "𐰇", "🏰", "👑", "🛡️", "📜", "✦", "⚙️", "🇰🇿", "🎓", "🗺️"];

export function TopicExplorer() {
  const [topics, setTopics] = useState<Topic[]>([]); const [query, setQuery] = useState(""); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  useEffect(() => { void fetch("/api/catalog/topics").then(async (response) => { if (!response.ok) throw new Error(); return response.json() as Promise<Topic[]>; }).then(setTopics).catch(() => setError("Не удалось загрузить каталог. Обновите страницу через минуту.")).finally(() => setLoading(false)); }, []);
  const groups = useMemo(() => { const normalized = query.trim().toLocaleLowerCase("ru"); return topics.filter((topic) => !normalized || `${topic.titleRu} ${topic.titleKk ?? ""} ${topic.category.titleRu}`.toLocaleLowerCase("ru").includes(normalized)).reduce<Record<string, Topic[]>>((result, topic) => { (result[topic.category.titleRu] ??= []).push(topic); return result; }, {}); }, [topics, query]);
  return <section className="catalog" id="catalog"><div className="section-heading"><div><p className="eyebrow">КАТАЛОГ ЕНТ</p><h2>Выберите, что повторить</h2></div><label className="topic-search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Тема, дата или эпоха" aria-label="Поиск по темам" /></label></div>{loading ? <div className="catalog-loading">Загружаем темы…</div> : error ? <div className="catalog-empty"><strong>Каталог временно недоступен</strong><p>{error}</p></div> : Object.keys(groups).length === 0 ? <div className="catalog-empty"><strong>Ничего не найдено</strong><p>Попробуйте другой запрос.</p></div> : <div className="topic-groups">{Object.entries(groups).map(([category, listed], categoryIndex) => <article className="topic-group" key={category}><div className="topic-group-title"><span>{icons[categoryIndex % icons.length]}</span><h3>{category}</h3></div><div className="topic-links">{listed.map((topic) => <a href={`/train?topic=${topic.id}`} key={topic.id}><span>{topic.titleRu}</span><small>{topic._count.questions} вопросов</small></a>)}</div></article>)}</div>}</section>;
}
