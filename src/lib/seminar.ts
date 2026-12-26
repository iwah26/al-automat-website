import { getRabanimSupabase } from "@/lib/rabanimSupabase";

// סדנת קלוד קוד לבנות סמינר — מחזור ה׳ (1.2027)
export const SEMINAR_COHORT = "seminar1";
export const SEMINAR_PRICE = 800;
export const SEMINAR_DATES = "רביעי 6.1 + רביעי 13.1";
export const SEMINAR_HOURS = "10:00–13:00";
export const SEMINAR_ZOOM = "https://us02web.zoom.us/j/81063418754";
export const SEMINAR_NAME = "סדנת קלוד קוד לבנות סמינר";

// חברה מביאה חברה — רק לבנות הכיתה של שרה (בית ראש שערים).
// כל חברה ששילמה דרך הקישור = 10% מהמחיר המלא. 10 חברות = חינם.
export const FRIEND_DISCOUNT = Math.round(SEMINAR_PRICE * 0.1);
export const FRIENDS_FOR_FREE = 10;
export const SITE = "https://www.al-automat.co.il";

export function priceAfterFriends(paidFriends: number): number {
  return Math.max(0, SEMINAR_PRICE - Math.min(paidFriends, FRIENDS_FOR_FREE) * FRIEND_DISCOUNT);
}

export function friendLink(code: string) {
  return `${SITE}/seminar?c=${code}`;
}
export function ambassadorPage(code: string) {
  return `${SITE}/seminar/class/${code}`;
}

export interface AmbassadorRow {
  id: string;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  payment_status: string;
  amount_paid: number | null;
  ambassador_code: string;
}

export async function getAmbassador(code: string): Promise<AmbassadorRow | null> {
  if (!/^[a-z0-9]{4,12}$/.test(code)) return null;
  const { data } = await getRabanimSupabase()
    .from("rabanim_registrations")
    .select("id, first_name, last_name, phone, email, payment_status, amount_paid, ambassador_code")
    .eq("cohort", SEMINAR_COHORT)
    .eq("ambassador_code", code)
    .maybeSingle();
  return (data as AmbassadorRow) ?? null;
}

/** החברות שנרשמו דרך הקוד (בלי השגרירה עצמה, גם אם נרשמה דרך הקישור של עצמה) */
export async function getFriends(amb: AmbassadorRow) {
  const { data } = await getRabanimSupabase()
    .from("rabanim_registrations")
    .select("first_name, last_name, phone, payment_status, created_at")
    .eq("cohort", SEMINAR_COHORT)
    .eq("referral_code", amb.ambassador_code)
    .neq("id", amb.id)
    .order("created_at", { ascending: true });
  const rows = (data ?? []).filter((r) => r.phone !== amb.phone);
  return {
    paid: rows.filter((r) => r.payment_status === "paid"),
    pending: rows.filter((r) => r.payment_status !== "paid"),
  };
}

const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
export function newAmbassadorCode(): string {
  let s = "";
  for (let i = 0; i < 6; i++) s += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return s;
}
