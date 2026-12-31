import { NextRequest, NextResponse } from "next/server";
import { getRabanimSupabase } from "@/lib/rabanimSupabase";
import { requireHomeworkSession } from "@/lib/homeworkAuth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireHomeworkSession();
  if (denied) return denied;

  const { id } = await params;
  const body = await req.json();
  const { done } = body;

  if (typeof done !== "boolean") {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const supabase = getRabanimSupabase();
  const { error } = await supabase
    .from("coaching_homeworks")
    .update({ done })
    .eq("id", id);

  if (error) return NextResponse.json({ error: "DB error" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
