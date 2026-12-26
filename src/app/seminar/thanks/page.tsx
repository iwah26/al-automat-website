import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEMINAR_DATES, SEMINAR_HOURS } from "@/lib/seminar";

export const metadata = { title: "ההרשמה התקבלה | על אוטומט", robots: { index: false } };

export default function SeminarThanks() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-28 pb-20 px-6">
        <div className="max-w-xl mx-auto text-center">
          <h1 className="text-4xl font-black text-white mb-4">ההרשמה התקבלה! 🎉</h1>
          <p className="text-xl text-slate-300 mb-6">
            שלחנו לך מייל עם קישור הזום לשני המפגשים. לא הגיע? כדאי לבדוק בתיקיית הספאם.
          </p>
          <div className="p-5 rounded-2xl bg-brand-card border border-brand-accent/20 text-white font-semibold space-y-1">
            <p>📅 {SEMINAR_DATES}</p>
            <p>🕙 {SEMINAR_HOURS} · בזום</p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
