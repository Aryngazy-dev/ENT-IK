import { NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { db } from "@/server/db/client";
import { authSecret, setSession } from "@/server/auth/session";
import { credentialsSchema } from "@/shared/validation/auth";

export async function POST(request: Request) {
  const parsed = credentialsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Введите корректный email и пароль не короче 10 символов" }, { status: 400 });
  try {
    authSecret(); const user = await db.user.findUnique({ where: { email: parsed.data.email } });
    if (!user || !(await compare(parsed.data.password, user.passwordHash))) return NextResponse.json({ error: "Неверный email или пароль" }, { status: 401 });
    const hasAdmin = await db.user.count({ where: { role: "ADMIN" } });
    const resolvedUser = hasAdmin === 0 && user.role !== "ADMIN" ? await db.user.update({ where: { id: user.id }, data: { role: "ADMIN" } }) : user;
    await setSession({ userId: resolvedUser.id, role: resolvedUser.role });
    return NextResponse.json({ id: resolvedUser.id, email: resolvedUser.email, role: resolvedUser.role });
  } catch (error) {
    if (error instanceof Error && error.message.includes("AUTH_SECRET")) return NextResponse.json({ error: "На сайте не настроен AUTH_SECRET. Добавьте в Netlify случайную строку из 32+ символов." }, { status: 503 });
    return NextResponse.json({ error: "Сервис входа временно недоступен. Повторите попытку." }, { status: 503 });
  }
}
