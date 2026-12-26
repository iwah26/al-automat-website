import { NextRequest, NextResponse } from "next/server";
import { getRabanimSupabase } from "@/lib/rabanimSupabase";
import { finalizeRegistrationPayment } from "@/lib/finalizeRegistrationPayment";
import { createPaymentForm, priceTestCode, type PaymentMethod } from "@/lib/morning";
import { getAmbassador, getFriends, priceAfterFriends, SEMINAR_NAME } from "@/lib/seminar";

// השגרירה משלמת על הסדנה לפי מספר החברות ששילמו עד עכשיו.
// חברות שישלמו אחרי זה — החזר (מופיע בדף האישי ובהודעה ליצחק).
export async function POST(req: NextRequest) {
  try {
    const { code, paymentMethod, testCode } = await req.json();
    const amb = await getAmbassador(String(code ?? ""));
    if (!amb) return NextResponse.json({ error: "not found" }, { status: 404 });
    if (amb.payment_status === "paid") return NextResponse.json({ error: "already paid" }, { status: 409 });

    const { paid } = await getFriends(amb);
    const n = paid.length;
    const price = priceAfterFriends(n);
    const supabase = getRabanimSupabase();
    await supabase.from("rabanim_registrations").update({ amount_paid: price }).eq("id", amb.id);

    const back = `/seminar/class/${amb.ambassador_code}`;

    if (price === 0) {
      // 10 חברות — הסדנה בחינם, בלי סליקה
      await finalizeRegistrationPayment({ ...amb, location: null, cohort: "seminar1" });
      return NextResponse.json({ url: `${back}?paid=1` });
    }

    const method: PaymentMethod = paymentMethod === "bit" || paymentMethod === "credit2" ? paymentMethod : "credit";
    const isPriceTest = typeof testCode === "string" && testCode === priceTestCode();
    const url = await createPaymentForm({
      registrationId: amb.id,
      name: `${amb.first_name} ${amb.last_name}`.trim(),
      email: amb.email,
      phone: String(amb.phone).replace(/^\+?972/, "0"),
      amount: isPriceTest ? 1 : price,
      description: `${isPriceTest ? "בדיקה — " : ""}${SEMINAR_NAME} — 6.1 + 13.1${n > 0 ? ` (הנחת חברות ${Math.min(n, 10) * 10}%)` : ""}`,
      method,
      origin: req.nextUrl.origin,
      failurePath: back,
      successPath: () => `${back}?paid=1`,
    });
    return NextResponse.json({ url });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
