import { NextRequest, NextResponse } from "next/server";
import {
  HOMEWORK_COOKIE,
  HOMEWORK_SESSION_SECONDS,
  checkHomeworkPassword,
  newHomeworkSession,
} from "@/lib/homeworkAuth";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!checkHomeworkPassword(body?.password)) {
    await new Promise((r) => setTimeout(r, 1000));
    return NextResponse.json({ error: "Wrong password" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(HOMEWORK_COOKIE, newHomeworkSession(), {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/api/coaching-homework",
    maxAge: HOMEWORK_SESSION_SECONDS,
  });
  return res;
}
