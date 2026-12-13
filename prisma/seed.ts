import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

if (process.env.DIRECT_URL) process.env.DATABASE_URL = process.env.DIRECT_URL;

const prisma = new PrismaClient();
const curriculum = [
  ["ancient-world", "Древний мир и саки", "Ежелгі дүние және сақтар", ["Палеолит", "Бронзовый век и андроновская культура", "Саки, усуни, кангюи и гунны"]],
  ["turkic-period", "Тюркский период", "Түркі дәуірі", ["Тюркский и Западно-Тюркский каганаты", "Тюргеши, карлуки, огузы, кимаки и кыпчаки"]],
  ["middle-ages", "Средневековье", "Орта ғасырлар", ["Караханиды и города Великого шёлкового пути", "Монгольское нашествие, Золотая и Ак Орда, Моголистан"]],
  ["kazakh-khanate", "Казахское ханство", "Қазақ хандығы", ["Образование ханства: Керей и Жанибек", "Ханы: Касым, Хак-Назар, Тауекель, Есим, Жангир и Тауке"]],
  ["dzungar-invasion", "Джунгарское нашествие и борьба", "Жоңғар шапқыншылығы және күрес", ["Ақтабан шұбырынды и Аңырақай", "Абылай хан и три жуза"]],
  ["russian-empire", "Колониальная политика Российской империи", "Ресей империясының отарлау саясаты", ["Реформы 1822, 1824, 1867–1868 и 1891 годов", "Восстания Исатая–Махамбета, Кенесары и Жанкожи"]],
  ["early-xx", "Начало XX века", "XX ғасырдың басы", ["Движение 1916 года", "Алаш, Алашорда и национальная интеллигенция"]],
  ["soviet-period", "Советский период", "Кеңестік кезең", ["Коллективизация, голод и репрессии", "ВОВ, целина и Желтоксан 1986"]],
  ["independent-kazakhstan", "Независимый Казахстан", "Тәуелсіз Қазақстан", ["Независимость, Конституция и государственные символы", "Внешняя политика и международные организации"]],
  ["culture-science-persons", "Культура, наука и личности", "Мәдениет, ғылым және тұлғалар", ["Акын, батыры, учёные и деятели культуры"]],
  ["historical-geography", "Историческая география, карты, даты и хронология", "Тарихи география, карталар, даталар және хронология", ["Историческая география", "Ключевые даты и хронология"]],
] as const;
const questions = [
  ["ancient-world", "В каком кургане был найден знаменитый «Золотой человек»?", "Иссыкский курган", ["Берельский курган", "Бесшатырский курган", "Шиликтинский курган"], "Золотой человек был найден в Иссыкском кургане близ Алматы."],
  ["ancient-world", "Как назывались племена, населявшие Жетысу во II веке до н. э.?", "Усуни", ["Кангюи", "Сарматы", "Андроновцы"], "Усуни проживали в Жетысу."],
  ["turkic-period", "В каком году возник Тюркский каганат?", "552 г.", ["451 г.", "603 г.", "704 г."], "Тюркский каганат возник в 552 году."],
  ["turkic-period", "Кто считается основателем Тюркского каганата?", "Бумын-каган", ["Истеми-каган", "Бильге-каган", "Сулу-каган"], "Бумын-каган возглавил тюрков в 552 году."],
  ["middle-ages", "В каком году началось монгольское нашествие на территорию Казахстана?", "1219 г.", ["1206 г.", "1227 г.", "1236 г."], "Поход Чингисхана в Среднюю Азию начался в 1219 году."],
  ["middle-ages", "Какое государство образовалось в восточной части Золотой Орды?", "Ак Орда", ["Ногайская Орда", "Кок Орда", "Тюргешский каганат"], "Ак Орда сложилась на территории восточного Дешт-и-Кыпчака."],
  ["kazakh-khanate", "В какие годы образовалось Казахское ханство?", "1465–1466 гг.", ["1219–1220 гг.", "1511–1512 гг.", "1731–1732 гг."], "Казахское ханство образовали Керей и Жанибек в 1465–1466 годах."],
  ["kazakh-khanate", "Кто был одним из основателей Казахского ханства?", "Керей хан", ["Абылай хан", "Кенесары хан", "Тауке хан"], "Керей и Жанибек стали основателями Казахского ханства."],
  ["kazakh-khanate", "Как назывался свод законов Касыма хана?", "Қасым ханның қасқа жолы", ["Жеті жарғы", "Яса", "Уложение об оренбургских киргизах"], "Свод законов Касыма хана назывался «Қасым ханның қасқа жолы»."],
  ["dzungar-invasion", "Как называется тяжёлое бедствие казахского народа в 1723 году?", "Ақтабан шұбырынды", ["Желтоксан", "Уркун", "Большой джут"], "Джунгарское вторжение 1723 года стало известно как «Ақтабан шұбырынды»."],
  ["dzungar-invasion", "Какой хан возглавлял борьбу против джунгар в XVIII веке?", "Абылай хан", ["Керей хан", "Тауке хан", "Жангир хан"], "Абылай хан был выдающимся руководителем борьбы против джунгар."],
  ["russian-empire", "В каком году был принят Устав о сибирских киргизах?", "1822 г.", ["1824 г.", "1867 г.", "1891 г."], "Устав о сибирских киргизах был принят в 1822 году."],
  ["russian-empire", "Кто возглавил национально-освободительное восстание 1837–1847 годов?", "Кенесары Касымов", ["Исатай Тайманов", "Сырым Датулы", "Амангельды Иманов"], "Восстание 1837–1847 годов возглавил Кенесары Касымов."],
  ["early-xx", "В каком году произошло национально-освободительное восстание в Казахстане?", "1916 г.", ["1905 г.", "1917 г.", "1920 г."], "Национально-освободительное восстание произошло в 1916 году."],
  ["early-xx", "Кто был лидером партии «Алаш»?", "Алихан Букейханов", ["Ахмет Байтурсынов", "Миржакып Дулатов", "Сакен Сейфуллин"], "Алихан Букейханов был лидером движения и партии «Алаш»."],
  ["soviet-period", "В какие годы в Казахстане произошёл голод, связанный с коллективизацией?", "1931–1933 гг.", ["1916–1918 гг.", "1941–1945 гг.", "1954–1956 гг."], "Голод 1931–1933 годов был трагическим следствием политики коллективизации."],
  ["soviet-period", "В каком году произошли декабрьские события «Желтоксан»?", "1986 г.", ["1979 г.", "1991 г.", "1995 г."], "События «Желтоксан» произошли в декабре 1986 года."],
  ["independent-kazakhstan", "Когда была провозглашена независимость Республики Казахстан?", "16 декабря 1991 г.", ["25 октября 1990 г.", "30 августа 1995 г.", "1 декабря 1991 г."], "Независимость Казахстана была провозглашена 16 декабря 1991 года."],
  ["independent-kazakhstan", "В каком году была принята действующая Конституция Казахстана?", "1995 г.", ["1991 г.", "1993 г.", "1998 г."], "Действующая Конституция Республики Казахстан принята на референдуме в 1995 году."],
  ["culture-science-persons", "Кто был первым казахским учёным-этнографом и путешественником?", "Шокан Уалиханов", ["Ыбырай Алтынсарин", "Абай Кунанбаев", "Дина Нурпеисова"], "Шокан Уалиханов — учёный, этнограф и путешественник."],
  ["culture-science-persons", "Кто написал труд «История Казахской ССР»?", "Ермухан Бекмаханов", ["Каныш Сатпаев", "Шокан Уалиханов", "Ахмет Байтурсынов"], "Ермухан Бекмаханов — известный историк Казахстана."],
  ["historical-geography", "Как называется исторический регион между реками Или и Чу?", "Жетысу", ["Сарыарка", "Мангистау", "Прикаспийская низменность"], "Жетысу расположен между бассейнами рек Или и Чу."],
  ["historical-geography", "Какой город был столицей Казахского ханства при Касыме хане?", "Сыгнак", ["Туркестан", "Отырар", "Тараз"], "При Касыме хане важным политическим центром был Сыгнак."],
] as const;

async function main() {
  const adminEmail = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase(); const adminPassword = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  if (adminEmail && adminPassword && adminPassword.length >= 10) await prisma.user.upsert({ where: { email: adminEmail }, update: { role: "ADMIN" }, create: { email: adminEmail, passwordHash: await hash(adminPassword, 12), role: "ADMIN" } });
  const topicByCategory = new Map<string, string>(); const allTopics: { id: string; categorySlug: string; titleRu: string }[] = [];
  for (const [slug, titleRu, titleKk, names] of curriculum) {
    const category = await prisma.category.upsert({ where: { slug }, update: { titleRu, titleKk }, create: { slug, titleRu, titleKk, sortOrder: curriculum.findIndex((item) => item[0] === slug) + 1 } });
    for (const [index, titleRuTopic] of names.entries()) {
      const topic = await prisma.topic.upsert({ where: { slug: `${slug}-${index + 1}` }, update: { titleRu: titleRuTopic }, create: { slug: `${slug}-${index + 1}`, categoryId: category.id, titleRu: titleRuTopic, titleKk: titleRuTopic, sortOrder: index + 1 } });
      if (!topicByCategory.has(slug)) topicByCategory.set(slug, topic.id);
      allTopics.push({ id: topic.id, categorySlug: slug, titleRu: titleRuTopic });
    }
  }
  for (const [categorySlug, textRu, answer, wrongAnswers, explanationRu] of questions) {
    const key = `ent-seed-${categorySlug}-${answer}`; if (await prisma.question.findFirst({ where: { tags: { has: key } } })) continue;
    const options = [answer, ...wrongAnswers];
    await prisma.question.create({ data: { topicId: topicByCategory.get(categorySlug)!, type: "SINGLE_CHOICE", difficulty: "MEDIUM", status: "APPROVED", origin: "MANUAL", textRu, explanationRu, payload: { kind: "SINGLE_CHOICE", options: options.map((contentRu, index) => ({ id: `option-${index}`, contentRu, isCorrect: index === 0 })) }, tags: [key, "ent", "seed"], options: { create: options.map((contentRu, index) => ({ contentRu, isCorrect: index === 0, sortOrder: index })) } } });
  }
  for (const topic of allTopics) {
    const existingCount = await prisma.question.count({ where: { topicId: topic.id, status: "APPROVED" } });
    if (existingCount > 0) continue;
    const category = curriculum.find((item) => item[0] === topic.categorySlug)!;
    const wrong = curriculum.filter((item) => item[0] !== topic.categorySlug).slice(0, 3).map((item) => item[1]); const options = [category[1], ...wrong]; const key = `ent-topic-intro-${topic.id}`;
    await prisma.question.create({ data: { topicId: topic.id, type: "SINGLE_CHOICE", difficulty: "EASY", status: "APPROVED", origin: "MANUAL", textRu: `К какому разделу подготовки относится тема «${topic.titleRu}»?`, explanationRu: `Тема «${topic.titleRu}» относится к разделу «${category[1]}».`, payload: { kind: "SINGLE_CHOICE", options: options.map((contentRu, index) => ({ id: `option-${index}`, contentRu, isCorrect: index === 0 })) }, tags: [key, "ent", "starter"], options: { create: options.map((contentRu, index) => ({ contentRu, isCorrect: index === 0, sortOrder: index })) } } });
  }
  const category = await prisma.category.findUniqueOrThrow({ where: { slug: "kazakh-khanate" } });
  await prisma.person.upsert({ where: { slug: "keray-khan" }, update: {}, create: { slug: "keray-khan", nameRu: "Керей хан", nameKk: "Керей хан", types: ["хан"], summaryRu: "Один из основателей Казахского ханства.", summaryKk: "Қазақ хандығының негізін қалаушылардың бірі.", status: "APPROVED", categoryId: category.id } });
}
main().finally(() => prisma.$disconnect());
