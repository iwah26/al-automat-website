import Link from "next/link";
import { headers } from "next/headers";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getRabanimSupabase } from "@/lib/rabanimSupabase";
import { SEMINAR_PRICE, SEMINAR_DATES, SEMINAR_HOURS } from "@/lib/seminar";

export const metadata = {
  title: "סדנת קלוד קוד לבנות סמינר — לבנות מערכות ואפליקציות בלי קוד | על אוטומט",
  description: "סדנה מעשית לבנות סמינר: לבנות מערכות ואפליקציות בלי לדעת קוד. רביעי 6.1 + 13.1, 10:00–13:00, בזום.",
};

async function logClickIfPresent(code: string | undefined) {
  if (!code) return;
  try {
    const ua = (await headers()).get("user-agent") ?? undefined;
    await getRabanimSupabase().from("rabanim_link_clicks").insert({ code, user_agent: ua });
  } catch {
    // מעקב בלבד
  }
}

export default async function SeminarPage({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  await logClickIfPresent(c);
  const formHref = c ? `/seminar/form?c=${encodeURIComponent(c)}` : "/seminar/form";

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-28 pb-20 px-6">
        <div className="max-w-2xl mx-auto text-right mb-16">
          <div className="text-center mb-10">
            <p className="inline-block mb-4 px-4 py-1 rounded-full bg-brand-card text-brand-accent font-bold">סדנת קלוד קוד לבנות סמינר</p>
            <p className="text-xl text-slate-300 mb-3">תכניסי את זה טוב טוב לראש:</p>
            <h1 className="text-4xl font-black text-white leading-snug">
              אם לא תדעי AI כמו מקצוענית —{" "}
              <span className="text-brand-accent">תישארי מאחור.</span>
            </h1>
            <p className="text-xl text-white font-bold mt-4">
              סדנה מעשית: לבנות מערכות ואפליקציות לעבודה — בלי לדעת קוד.
            </p>
          </div>

          <div className="space-y-5 text-slate-300 text-lg leading-relaxed">
            <p>
              מקומות עבודה כבר מחפשים מי שיודעת לעבוד עם AI. לא מי ששואלת את ChatGPT
              שאלות — מי שיודעת לגרום ל-AI לעבוד בשבילה.
            </p>
            <p>
              בסדנה תלמדי לעבוד עם Claude Code — כלי AI שבונה בשבילך מערכות,
              אפליקציות ואוטומציות. את מסבירה בעברית פשוטה מה את צריכה, והוא בונה.
            </p>
            <p className="font-semibold text-white">בשני מפגשים תבני בעצמך:</p>
            <ul className="space-y-2">
              <li>🛠️ מערכת או אפליקציה אמיתית לעבודה שלך</li>
              <li>🤖 אוטומציה שחוסכת לך שעות בכל שבוע</li>
              <li>🧠 את הדרך לעבוד עם AI כמו מקצוענית — ולהמשיך לבנות לבד</li>
            </ul>
            <p>
              <span className="text-white font-semibold">לא צריך:</span> ידע בתכנות, רקע טכני או ניסיון קודם עם AI.
              <br />
              <span className="text-white font-semibold">צריך:</span> מחשב, אינטרנט ורצון לא להישאר מאחור.
            </p>

            <div className="p-5 rounded-2xl bg-brand-card border border-brand-accent/20 space-y-1">
              <p className="font-semibold text-white">📅 {SEMINAR_DATES}</p>
              <p className="font-semibold text-white">🕙 {SEMINAR_HOURS}</p>
              <p className="font-semibold text-white">💻 בזום</p>
            </div>
          </div>

          <div className="mt-12 p-6 rounded-2xl bg-brand-card border border-brand-accent/20">
            <div className="flex items-center gap-4 mb-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/yitzchak-wahnon.jpg" alt="יצחק ווחנון" className="w-16 h-16 rounded-full object-cover border-2 border-brand-accent flex-shrink-0" />
              <h2 className="text-xl font-bold text-white">מי מעביר?</h2>
            </div>
            <div className="space-y-4 text-slate-300 leading-relaxed">
              <p>יצחק ווחנון, מנהל קודשא.</p>
              <p>
                אני מריץ בעזרת AI מערכות ניהול, אוטומציות ואתרים — ואת הדרך הזאת אני מלמד
                בסדנה, צעד אחר צעד, גם למי שמעולם לא נגעה בקוד.
              </p>
            </div>
          </div>

          <div className="text-center mt-12">
            <p className="text-3xl font-black text-white mb-8">כל זה רק ב-{SEMINAR_PRICE}₪</p>
            <Link
              href={formHref}
              className="inline-block px-10 py-4 rounded-xl bg-gradient-to-l from-brand-accent-2 to-brand-accent text-white font-bold text-lg hover:opacity-90 transition-opacity"
            >
              להרשמה ←
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
