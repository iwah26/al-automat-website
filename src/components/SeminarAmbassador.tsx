"use client";

import { useState } from "react";
import { DIAL_CODES } from "@/lib/dialCodes";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const inputBase =
  "px-4 py-3 rounded-xl bg-brand-card border border-brand-accent/30 text-white placeholder-slate-400 focus:outline-none focus:border-brand-accent transition-colors text-right";
const btnPay =
  "py-4 px-2 rounded-xl text-white font-bold leading-tight hover:opacity-90 transition-opacity disabled:opacity-40";

export function AmbassadorSignup() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dial, setDial] = useState("972");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const emailValid = EMAIL_REGEX.test(email);
  const valid = firstName.trim() && lastName.trim() && phone.trim() && emailValid;

  async function submit() {
    setStatus("loading");
    try {
      const res = await fetch("/api/seminar/ambassador", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          phone: `${dial}${phone.replace(/\D/g, "").replace(/^0+/, "")}`,
        }),
      });
      if (!res.ok) throw new Error();
      const { code } = await res.json();
      window.location.href = `/seminar/class/${code}?new=1`;
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <input placeholder="שם פרטי" value={firstName} onChange={(e) => setFirstName(e.target.value)} className={"w-full " + inputBase} />
        <input placeholder="שם משפחה" value={lastName} onChange={(e) => setLastName(e.target.value)} className={"w-full " + inputBase} />
      </div>
      <div className="flex gap-2">
        <input type="tel" placeholder="טלפון" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputBase + " flex-1 min-w-0"} />
        <select value={dial} onChange={(e) => setDial(e.target.value)} className={inputBase + " w-24 flex-none truncate text-sm"}>
          {DIAL_CODES.map((c) => (
            <option key={c.iso2} value={c.dialCode}>+{c.dialCode} {c.name}</option>
          ))}
        </select>
      </div>
      <div>
        <input type="email" placeholder="מייל" value={email} onChange={(e) => setEmail(e.target.value)} className={"w-full " + inputBase} />
        {email.length > 0 && !emailValid && <p className="text-red-400 text-sm mt-1">כתובת מייל לא תקינה</p>}
      </div>
      <button
        onClick={submit}
        disabled={!valid || status === "loading"}
        className={btnPay + " w-full text-lg bg-gradient-to-l from-brand-accent-2 to-brand-accent"}
      >
        {status === "loading" ? "רגע..." : "לקבלת הקישור האישי שלי ←"}
      </button>
      {status === "error" && <p className="text-red-400 text-center">משהו השתבש. נסי שוב.</p>}
    </div>
  );
}

export function CopyLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  const shareText = `סדנת קלוד קוד לבנות סמינר — לבנות מערכות ואפליקציות בלי לדעת קוד.\nרביעי 6.1 + 13.1 · 10:00–13:00 · בזום\nלהרשמה: ${link}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // דפדפן בלי הרשאה — הקישור גלוי וניתן לסימון ידני
    }
  }
  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ text: shareText });
      } catch {
        // המשתמשת ביטלה
      }
    } else {
      await navigator.clipboard.writeText(shareText).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div>
      <p dir="ltr" className="font-mono text-lg text-white bg-brand-bg rounded-xl px-4 py-3 break-all select-all text-center">
        {link}
      </p>
      <div className="grid grid-cols-2 gap-2 mt-3">
        <button onClick={copy} className={btnPay + " bg-brand-dark border border-brand-accent/40"}>
          {copied ? "הועתק ✓" : "📋 העתקת הקישור"}
        </button>
        <button onClick={share} className={btnPay + " bg-gradient-to-l from-brand-accent-2 to-brand-accent"}>
          📤 שליחה לחברה
        </button>
      </div>
    </div>
  );
}

export function AmbassadorPay({ code, price, testCode }: { code: string; price: number; testCode?: string }) {
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  async function pay(paymentMethod: "credit" | "credit2" | "bit" | "free") {
    setStatus("loading");
    try {
      const res = await fetch("/api/seminar/ambassador/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, paymentMethod, testCode }),
      });
      if (!res.ok) throw new Error();
      const { url } = await res.json();
      window.location.href = url;
    } catch {
      setStatus("error");
    }
  }

  return (
    <div>
      {testCode && (
        <p className="mb-4 p-3 rounded-xl border border-yellow-400/60 text-yellow-300 text-center font-bold">
          🧪 מצב בדיקה — החיוב יהיה ₪1 בלבד
        </p>
      )}
      {price === 0 ? (
        <button onClick={() => pay("free")} disabled={status === "loading"} className={btnPay + " w-full text-lg bg-green-600"}>
          🎉 לאישור ההרשמה בחינם
        </button>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          <button onClick={() => pay("credit")} disabled={status === "loading"} className={btnPay + " bg-gradient-to-l from-brand-accent-2 to-brand-accent"}>
            💳 אשראי<span className="block text-sm font-normal opacity-90">תשלום אחד</span>
          </button>
          <button onClick={() => pay("credit2")} disabled={status === "loading"} className={btnPay + " bg-gradient-to-l from-brand-accent-2 to-brand-accent"}>
            💳 אשראי<span className="block text-sm font-normal opacity-90">2 תשלומים</span>
          </button>
          <button onClick={() => pay("bit")} disabled={status === "loading"} className={btnPay + " bg-[#00a3a6]"}>
            bit<span className="block text-sm font-normal opacity-90">תשלום אחד</span>
          </button>
        </div>
      )}
      {status === "loading" && <p className="text-slate-300 text-center mt-3">מעבירה לתשלום...</p>}
      {status === "error" && <p className="text-red-400 text-center mt-3">משהו השתבש. נסי שוב.</p>}
    </div>
  );
}
