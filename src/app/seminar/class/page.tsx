import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AmbassadorSignup } from "@/components/SeminarAmbassador";
import { SEMINAR_PRICE, SEMINAR_DATES, SEMINAR_HOURS, FRIEND_DISCOUNT, priceAfterFriends } from "@/lib/seminar";

// דף סגור — רק לבנות הכיתה של שרה (בית ראש שערים). לא בתפריט, לא במנועי חיפוש.
export const metadata = {
  title: "חברה מביאה חברה — מבצע לבנות הכיתה | על אוטומט",
  robots: { index: false, follow: false },
};

const STEPS = [1, 3, 5, 10];

export default function SeminarClassPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-28 pb-20 px-6">
        <div className="max-w-2xl mx-auto text-right">
          <div className="text-center mb-10">
            <p className="inline-block mb-4 px-4 py-1 rounded-full bg-yellow-400/15 text-yellow-300 font-bold">🔒 מבצע רק לבנות הכיתה</p>
            <h1 className="text-4xl font-black text-white leading-snug">
              חברה מביאה חברה —{" "}
              <span className="text-brand-accent">עד סדנה בחינם</span>
            </h1>
            <p className="text-lg text-slate-300 mt-4">
              סדנת קלוד קוד לבנות סמינר · {SEMINAR_DATES} · {SEMINAR_HOURS} · בזום
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-brand-card border border-brand-accent/20">
            <h2 className="text-xl font-bold text-white mb-4">איך זה עובד?</h2>
            <ol className="space-y-3 text-slate-300 text-lg">
              <li><b className="text-white">1.</b> נרשמת כאן ומקבלת קישור אישי.</li>
              <li><b className="text-white">2.</b> שולחת אותו לחברות — אחיות, שכנות, חברות מכל מקום.</li>
              <li><b className="text-white">3.</b> על כל חברה שנרשמת ומשלמת דרך הקישור שלך — יורדים לך <b className="text-white">{FRIEND_DISCOUNT}₪ (10%)</b> מהמחיר.</li>
            </ol>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-6 text-center">
              <div className="p-3 rounded-xl bg-brand-bg">
                <p className="text-sm text-slate-400">בלי חברות</p>
                <p className="text-lg sm:text-xl font-black text-white">{SEMINAR_PRICE}₪</p>
              </div>
              {STEPS.map((n) => (
                <div key={n} className={`p-3 rounded-xl ${n === 10 ? "bg-green-600/25 border border-green-500/50" : "bg-brand-bg"}`}>
                  <p className="text-sm text-slate-400">{n} {n === 1 ? "חברה" : "חברות"}</p>
                  <p className={`text-lg sm:text-xl font-black ${n === 10 ? "text-green-400" : "text-white"}`}>
                    {priceAfterFriends(n) === 0 ? "חינם!" : `${priceAfterFriends(n)}₪`}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 p-6 rounded-2xl bg-brand-card border border-brand-accent/40">
            <h2 className="text-xl font-bold text-white mb-1">לקבלת הקישור האישי</h2>
            <p className="text-slate-400 mb-5">הקישור והדף האישי שלך יישלחו גם למייל.</p>
            <AmbassadorSignup />
          </div>

          <div className="mt-8 space-y-2 text-slate-400 text-sm leading-relaxed">
            <p>⚠️ <b className="text-slate-200">המבצע רק לבנות הכיתה.</b> אל תעבירי את הדף הזה הלאה — לחברות שולחים רק את הקישור האישי שלך.</p>
            <p>• החברות נרשמות במחיר המלא ({SEMINAR_PRICE}₪). חברה נספרת רק אחרי שהיא שילמה.</p>
            <p>• בדף האישי רואים בכל רגע כמה חברות נרשמו ומה המחיר שלך, ומשם משלמים.</p>
            <p>• אם כבר שילמת ואחר כך הצטרפו עוד חברות — נחזיר לך את ההפרש אחרי הסדנה.</p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
