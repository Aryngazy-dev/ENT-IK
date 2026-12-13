import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { db } from "@/server/db/client";
import { authSecret, setSession } from "@/server/auth/session";
import { credentialsSchema } from "@/shared/validation/auth";

export async function POST(request: Request) {
  const parsed = credentialsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Введите корректный email и пароль не короче 10 символов", details: parsed.error.flatten() }, { status: 400 });
  try {
    authSecret();
    const passwordHash = await hash(parsed.data.password, 12);
    const user = await db.$transaction(async (transaction) => {
      const existing = await transaction.user.findUnique({ where: { email: parsed.data.email } });
      if (existing) throw new Error("EMAIL_TAKEN");
      const hasAdmin = await transaction.user.count({ where: { role: "ADMIN" } });
      return transaction.user.create({ data: { email: parsed.data.email, passwordHash, role: hasAdmin === 0 ? "ADMIN" : "STUDENT" } });
    });
    await setSession({ userId: user.id, role: user.role });
    return NextResponse.json({ id: user.id, email: user.email, role: user.role }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_TAKEN") return NextResponse.json({ error: "Этот email уже зарегистрирован. Переключитесь на вход." }, { status: 409 });
    if (error instanceof Error && error.message.includes("AUTH_SECRET")) return NextResponse.json({ error: "На сайте не настроен AUTH_SECRET. Добавьте в Netlify случайную строку из 32+ символов и повторите попытку." }, { status: 503 });
    return NextResponse.json({ error: "Не удалось создать аккаунт. Проверьте подключение к базе и повторите попытку." }, { status: 503 });
  }
}
