import { NextResponse } from "next/server";
import { isErrorResponse, requireUser } from "@/server/auth/authorization";
import { questionInputSchema } from "@/shared/validation/question";
import { createQuestion } from "@/server/services/questions";

export async function POST(request: Request) {
  const access = await requireUser(); if (isErrorResponse(access)) return access;
  const parsed = questionInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Проверьте тему, текст, четыре варианта и объяснение." }, { status: 400 });
  try {
    const question = await createQuestion({ ...parsed.data, status: "DRAFT", tags: [...parsed.data.tags, "community", access.userId] });
    return NextResponse.json({ id: question.id, message: "Вопрос отправлен на модерацию. Спасибо!" }, { status: 201 });
  } catch { return NextResponse.json({ error: "Не удалось сохранить вопрос. Выберите существующую тему." }, { status: 409 }); }
}
