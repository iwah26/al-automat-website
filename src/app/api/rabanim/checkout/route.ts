import { NextRequest, NextResponse } from "next/server";
import { getRabanimSupabase } from "@/lib/rabanimSupabase";
import { createOrder } from "@/lib/paypal";
import { getPriceILS, COHORT_FORM_PATH } from "@/lib/rabanimPricing";
import { createPaymentForm, priceTestCode, type PaymentMethod } from "@/lib/morning";

// מחזורים שמשלמים דרך מורנינג (אשראי/ביט) במקום PayPal
const MORNING_COHORTS = new Set(["round4", "seminar1"]);

// שם המוצר בחשבונית ולאן חוזרים אחרי תשלום — לכל מחזור
const COHORT_CHECKOUT: Record<string, { description: string; successPath: (rid: string, sig: string) => string }> = {
  round4: {
    description: "סדנת Claude Code לחרדים — 20.10 + 27.10",
    // אחרי התשלום — לטופס השאלות המלא, עם הפרטים שכבר מולאו
    successPath: (rid, sig) => `/sadna/details?rid=${encodeURIComponent(rid)}&sig=${sig}`,
  },
  seminar1: {
    description: "סדנת קלוד קוד לבנות סמינר — 7.1 + 14.1",
    successPath: () => "/seminar/thanks",
  },
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { firstName, lastName, phone, email, role, communityName, location, referralCode, cohort, paymentMethod, testCode } = body;

    if (!firstName || !lastName || !phone || !email) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const supabase = getRabanimSupabase();
    const { data: registration, error } = await supabase
      .from("rabanim_registrations")
      .insert({
        first_name: firstName,
        last_name: lastName,
        phone,
        email,
        role,
        community_name: communityName,
        location,
        referral_code: referralCode || null,
        cohort: cohort || "round1",
      })
      .select()
      .single();

    if (error || !registration) {
      console.error("Supabase insert error:", error);
      return NextResponse.json({ error: "DB error" }, { status: 500 });
    }

    const origin = req.nextUrl.origin;

    if (MORNING_COHORTS.has(cohort)) {
      const method: PaymentMethod = paymentMethod === "bit" || paymentMethod === "credit2" ? paymentMethod : "credit";
      // קישור בדיקה של יצחק — ₪1 במקום המחיר המלא
      const isPriceTest = typeof testCode === "string" && testCode === priceTestCode();
      // ביט שולח SMS למספר הזה — פורמט מקומי 05X
      const localPhone = String(phone).replace(/^\+?972/, "0");
      const url = await createPaymentForm({
        registrationId: registration.id,
        name: `${firstName} ${lastName}`.trim(),
        email,
        phone: localPhone,
        amount: isPriceTest ? 1 : getPriceILS(cohort),
        description: `${isPriceTest ? "בדיקה — " : ""}${COHORT_CHECKOUT[cohort].description}`,
        method,
        origin,
        failurePath: COHORT_FORM_PATH[cohort] ?? COHORT_FORM_PATH.round1,
        successPath: COHORT_CHECKOUT[cohort].successPath,
      });
      return NextResponse.json({ url });
    }

    const { approveUrl } = await createOrder({
      registrationId: registration.id,
      firstName,
      lastName,
      email,
      returnUrl: `${origin}/api/rabanim/paypal-return`,
      cancelUrl: `${origin}${COHORT_FORM_PATH[cohort] ?? COHORT_FORM_PATH.round1}`,
      priceILS: getPriceILS(cohort || "round1"),
    });

    return NextResponse.json({ url: approveUrl });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
