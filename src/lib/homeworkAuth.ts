import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

// Password gate for /coaching-homework. The cookie is signed with the password itself,
// so changing COACHING_HOMEWORK_PASSWORD signs every device out.
export const HOMEWORK_COOKIE = "homework_session";
export const HOMEWORK_SESSION_SECONDS = 180 * 24 * 60 * 60;

const digest = (s: string) => createHash("sha256").update(s).digest();
const sameText = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

const sign = (exp: string, password: string) =>
  createHmac("sha256", password).update(`homework.${exp}`).digest("base64url");

export function checkHomeworkPassword(input: unknown): boolean {
  const password = process.env.COACHING_HOMEWORK_PASSWORD;
  return !!password && typeof input === "string" && sameText(input.trim().toLowerCase(), password);
}

export function newHomeworkSession(): string {
  const password = process.env.COACHING_HOMEWORK_PASSWORD;
  if (!password) throw new Error("COACHING_HOMEWORK_PASSWORD missing");
  const exp = String(Date.now() + HOMEWORK_SESSION_SECONDS * 1000);
  return `${exp}.${sign(exp, password)}`;
}

function isValidSession(token: string | undefined): boolean {
  const password = process.env.COACHING_HOMEWORK_PASSWORD;
  if (!password || !token) return false; // no password configured = closed
  const [exp, sig] = token.split(".");
  if (!exp || !sig || !(Number(exp) > Date.now())) return false;
  return sameText(sig, sign(exp, password));
}

/** First line of every homework handler: returns a 401 response, or null when signed in. */
export async function requireHomeworkSession(): Promise<NextResponse | null> {
  const jar = await cookies();
  if (isValidSession(jar.get(HOMEWORK_COOKIE)?.value)) return null;
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
