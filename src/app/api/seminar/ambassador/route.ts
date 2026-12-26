import { NextRequest, NextResponse } from "next/server";
import { getRabanimSupabase } from "@/lib/rabanimSupabase";
import { sendMail } from "@/lib/mailer";
import {
  SEMINAR_COHORT, SEMINAR_NAME, SEMINAR_DATES, SEMINAR_HOURS, FRIEND_DISCOUNT,
  newAmbassadorCode, friendLink, ambassadorPage,
} from "@/lib/seminar";

// הרשמה למבצע "חברה מביאה חברה" (רק לבנות הכיתה של שרה, בית ראש שערים).
// השגרירה נשמרת כהרשמה לסדנה (עוד לא שולמה) עם קוד אישי. אותו טלפון = אותו קוד.
export async function POST(req: NextRequest) {
  try {
    const { firstName, lastName, phone, email } = await req.json();
    if (!firstName?.trim() || !lastName?.trim() || !phone?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email ?? "")) {
      return NextResponse.json({ error: "missing fields" }, { status: 400 });
    }
    const supabase = getRabanimSupabase();

    const { data: existing } = await supabase
      .from("rabanim_registrations")
      .select("id, ambassador_code")
      .eq("cohort", SEMINAR_COHORT)
      .eq("phone", phone)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    let code = existing?.ambassador_code as string | null | undefined;
    let isNew = false;

    for (let attempt = 0; !code && attempt < 5; attempt++) {
      const candidate = newAmbassadorCode();
      const { error } = existing
        ? await supabase.from("rabanim_registrations").update({ ambassador_code: candidate }).eq("id", existing.id)
        : await supabase.from("rabanim_registrations").insert({
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            phone,
            email: email.trim(),
            role: "ambassador",
            community_name: "בית ראש שערים",
            cohort: SEMINAR_COHORT,
            ambassador_code: candidate,
          });
      if (!error) {
        code = candidate;
        isNew = true;
      } else if (error.code !== "23505") {
        console.error("seminar ambassador insert:", error);
        return NextResponse.json({ error: "DB error" }, { status: 500 });
      }
    }
    if (!code) return NextResponse.json({ error: "code" }, { status: 500 });

    if (isNew) {
      const btn = "display:inline-block; padding:12px 26px; background:#173149; color:#fff; border-radius:8px; text-decoration:none; font-weight:bold;";
      await sendMail(
        email.trim(),
        "הקישור האישי שלך — חברה מביאה חברה 🎁",
        `<div dir="rtl" style="font-family: Arial, sans-serif; line-height: 1.7; max-width: 560px;">
          <h2 style="margin:0 0 8px; color:#173149;">${SEMINAR_NAME}</h2>
          <p>שלום ${firstName.trim()},</p>
          <p><strong>נרשמת למבצע חברה מביאה חברה!</strong></p>
          <p>📅 ${SEMINAR_DATES} · ${SEMINAR_HOURS} · בזום</p>
          <p>על כל חברה שנרשמת ומשלמת דרך הקישור שלך יורדים לך ${FRIEND_DISCOUNT}₪ (10%) מהמחיר. 10 חברות = הסדנה בחינם.</p>
          <p><strong>הקישור לשליחה לחברות:</strong><br /><a href="${friendLink(code)}" dir="ltr">${friendLink(code)}</a></p>
          <p>בדף האישי רואים כמה חברות נרשמו, כמה הנחה צברת, ומשם משלמים:</p>
          <p><a href="${ambassadorPage(code)}" style="${btn}">לדף האישי שלך</a></p>
          <p style="margin-top:24px;">יצחק ווחנון · על אוטומט</p>
        </div>`
      ).catch((err) => console.error("seminar ambassador mail failed", err));
    }

    return NextResponse.json({ code });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
