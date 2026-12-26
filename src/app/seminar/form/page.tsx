import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SadnaQuickForm } from "@/components/SadnaQuickForm";
import { SEMINAR_PRICE, SEMINAR_DATES, SEMINAR_HOURS, SEMINAR_COHORT } from "@/lib/seminar";

export const metadata = {
  title: "הרשמה לסדנת קלוד קוד לבנות סמינר | על אוטומט",
  description: "הרשמה לסדנה — רביעי 6.1 + 13.1, 10:00–13:00, בזום",
};

export default async function SeminarFormPage({ searchParams }: { searchParams: Promise<{ c?: string; t?: string }> }) {
  const { c, t } = await searchParams;
  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-28 pb-20 px-6">
        <SadnaQuickForm
          referralCode={c}
          price={SEMINAR_PRICE}
          testCode={t}
          cohort={SEMINAR_COHORT}
          subtitle={`הרשמה לסדנת קלוד קוד לבנות סמינר · ${SEMINAR_DATES} · ${SEMINAR_HOURS}`}
          note="ממלאות 4 פרטים ועוברות לתשלום. פרטי הזום מגיעים מיד במייל."
          feminine
        />
      </main>
      <Footer />
    </>
  );
}
