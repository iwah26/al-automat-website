import { NextRequest, NextResponse } from "next/server";
import { getRabanimSupabase } from "@/lib/rabanimSupabase";

export const dynamic = "force-dynamic";

// QR דינמי: הקוד המודפס מצביע לכאן, והיעד נקרא מ-qr_links בכל סריקה
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const supabase = getRabanimSupabase();
  const { data: target, error } = await supabase.rpc("qr_hit", { p_slug: slug });

  if (error || !target) {
    return NextResponse.redirect("https://al-automat.co.il", 302);
  }

  // 302 ולא 301 - דפדפנים שומרים 301 בזיכרון ואז שינוי יעד לא יתפוס
  const res = NextResponse.redirect(target as string, 302);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
