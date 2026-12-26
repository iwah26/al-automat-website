import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AmbassadorPay, CopyLink } from "@/components/SeminarAmbassador";
import {
  getAmbassador, getFriends, priceAfterFriends, friendLink,
  SEMINAR_PRICE, SEMINAR_DATES, SEMINAR_HOURS, FRIEND_DISCOUNT, FRIENDS_FOR_FREE,
} from "@/lib/seminar";

export const dynamic = "force-dynamic";
export const metadata = { title: "הדף האישי שלך — חברה מביאה חברה | על אוטומט", robots: { index: false, follow: false } };

export default async function AmbassadorPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ new?: string; paid?: string; t?: string }>;
}) {
  const { code } = await params;
  const sp = await searchParams;
  const amb = await getAmbassador(code);
  if (!amb) notFound();

  const { paid, pending } = await getFriends(amb);
  const n = paid.length;
  const price = priceAfterFriends(n);
  const isPaid = amb.payment_status === "paid";
  const refund = isPaid ? Math.max(0, (amb.amount_paid ?? SEMINAR_PRICE) - price) : 0;
  const toFree = Math.max(0, FRIENDS_FOR_FREE - n);

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-28 pb-20 px-6">
        <div className="max-w-2xl mx-auto text-right space-y-6">
          {sp.new && (
            <p className="p-4 rounded-2xl bg-green-600/20 border border-green-500/50 text-green-200 font-semibold text-center">
              נרשמת למבצע! 🎉 שמרי את הדף הזה — שלחנו לך אותו גם למייל.
            </p>
          )}
          {sp.paid && (
            <p className="p-4 rounded-2xl bg-green-600/20 border border-green-500/50 text-green-200 font-semibold text-center">
              {isPaid ? "ההרשמה שלך לסדנה הושלמה! פרטי הזום נשלחו אלייך במייל." : "מעבדים את התשלום… רענני את הדף בעוד דקה."}
            </p>
          )}

          <div>
            <h1 className="text-3xl font-black text-white">שלום {amb.first_name} 👋</h1>
            <p className="text-slate-300 mt-1">סדנת קלוד קוד לבנות סמינר · {SEMINAR_DATES} · {SEMINAR_HOURS} · בזום</p>
          </div>

          <div className="p-6 rounded-2xl bg-brand-card border border-brand-accent/30">
            <h2 className="text-xl font-bold text-white mb-1">הקישור האישי שלך</h2>
            <p className="text-slate-400 mb-4">שולחים לחברות. על כל חברה שנרשמת ומשלמת דרכו — {FRIEND_DISCOUNT}₪ הנחה בשבילך.</p>
            <CopyLink link={friendLink(amb.ambassador_code)} />
          </div>

          <div className="p-6 rounded-2xl bg-brand-card border border-brand-accent/30">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-xl font-bold text-white">החברות שלך</h2>
              <p className="text-slate-300"><b className="text-white text-2xl">{n}</b> / {FRIENDS_FOR_FREE}</p>
            </div>
            <div className="grid grid-cols-10 gap-1.5 mt-4" aria-label={`${n} מתוך ${FRIENDS_FOR_FREE}`}>
              {Array.from({ length: FRIENDS_FOR_FREE }, (_, i) => (
                <div key={i} className={`h-3 rounded-full ${i < n ? "bg-green-500" : "bg-brand-bg"}`} />
              ))}
            </div>
            <p className="text-slate-300 mt-3">
              {toFree === 0 ? "🎉 הגעת ל-10 חברות — הסדנה בשבילך בחינם!" : `עוד ${toFree} ${toFree === 1 ? "חברה" : "חברות"} והסדנה בשבילך בחינם.`}
            </p>
            {(paid.length > 0 || pending.length > 0) && (
              <ul className="mt-4 space-y-1 text-slate-300">
                {paid.map((f, i) => (
                  <li key={`p${i}`}>✅ {f.first_name} {f.last_name?.[0] ? `${f.last_name[0]}׳` : ""} — שילמה</li>
                ))}
                {pending.map((f, i) => (
                  <li key={`w${i}`} className="text-slate-500">⏳ {f.first_name} {f.last_name?.[0] ? `${f.last_name[0]}׳` : ""} — נרשמה, עוד לא שילמה</li>
                ))}
              </ul>
            )}
          </div>

          <div className="p-6 rounded-2xl bg-brand-card border border-brand-accent/30">
            {isPaid ? (
              <>
                <h2 className="text-xl font-bold text-white">✅ את רשומה לסדנה</h2>
                <p className="text-slate-300 mt-2">שילמת {amb.amount_paid ?? SEMINAR_PRICE}₪. פרטי הזום נשלחו אלייך במייל.</p>
                {refund > 0 && (
                  <p className="mt-3 p-3 rounded-xl bg-green-600/20 text-green-200 font-semibold">
                    מאז שילמת הצטרפו עוד חברות — מגיע לך החזר של {refund}₪. נחזיר לך אותו אחרי הסדנה.
                  </p>
                )}
                {refund === 0 && n < FRIENDS_FOR_FREE && (
                  <p className="text-slate-400 mt-2">כל חברה נוספת שמצטרפת עכשיו = {FRIEND_DISCOUNT}₪ החזר בשבילך.</p>
                )}
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold text-white">המחיר שלך עכשיו</h2>
                <p className="mt-2 mb-5">
                  {n > 0 && <span className="text-slate-500 line-through ml-3 text-xl">{SEMINAR_PRICE}₪</span>}
                  <span className="text-4xl font-black text-white">{price === 0 ? "חינם!" : `${price}₪`}</span>
                  {n > 0 && <span className="text-green-400 font-bold mr-3">{Math.min(n, 10) * 10}% הנחה</span>}
                </p>
                <AmbassadorPay code={amb.ambassador_code} price={price} testCode={sp.t} />
                <p className="text-slate-500 text-sm mt-3">
                  אפשר לחכות עם התשלום עד שיצטרפו עוד חברות. ואם משלמים עכשיו — כל חברה שמצטרפת אחר כך = {FRIEND_DISCOUNT}₪ החזר.
                </p>
              </>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
