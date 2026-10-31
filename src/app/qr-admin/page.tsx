import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import QRCode from "qrcode";
import { getRabanimSupabase } from "@/lib/rabanimSupabase";

export const dynamic = "force-dynamic";

const SITE = "https://al-automat.co.il";

interface QrLink {
  slug: string;
  target_url: string;
  scans: number;
  updated_at: string;
}

async function updateTarget(formData: FormData) {
  "use server";
  const key = String(formData.get("key") ?? "");
  if (!process.env.QR_ADMIN_KEY || key !== process.env.QR_ADMIN_KEY) return;

  const slug = String(formData.get("slug") ?? "");
  let target = String(formData.get("target_url") ?? "").trim();
  if (!slug || !target) return;
  if (!/^https?:\/\//i.test(target)) target = `https://${target}`;

  const supabase = getRabanimSupabase();
  await supabase
    .from("qr_links")
    .update({ target_url: target, updated_at: new Date().toISOString() })
    .eq("slug", slug);
  revalidatePath("/qr-admin");
}

export default async function QrAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string }>;
}) {
  const { key } = await searchParams;
  if (!process.env.QR_ADMIN_KEY || key !== process.env.QR_ADMIN_KEY) notFound();

  const supabase = getRabanimSupabase();
  const { data, error } = await supabase
    .from("qr_links")
    .select("*")
    .order("slug");

  if (error) notFound();

  const links: QrLink[] = data ?? [];
  const svgs = await Promise.all(
    links.map((l) =>
      QRCode.toString(`${SITE}/qr/${l.slug}`, { type: "svg", margin: 2, width: 220 })
    )
  );

  return (
    <main className="min-h-screen bg-brand-bg py-10 px-4" dir="rtl">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-black text-white mb-8">קודי QR דינמיים</h1>

        <div className="space-y-6">
          {links.map((l, i) => (
            <div
              key={l.slug}
              className="rounded-2xl border border-brand-accent/20 bg-brand-dark p-6 flex flex-col sm:flex-row gap-6"
            >
              <div className="shrink-0 flex flex-col items-center gap-2">
                <div
                  className="bg-white rounded-xl p-2"
                  dangerouslySetInnerHTML={{ __html: svgs[i] }}
                />
                <a
                  href={`data:image/svg+xml;utf8,${encodeURIComponent(svgs[i])}`}
                  download={`qr-${l.slug}.svg`}
                  className="text-xs text-slate-400 underline"
                >
                  הורדה
                </a>
              </div>

              <div className="flex-1 min-w-0 space-y-3">
                <p className="text-slate-400 text-sm" dir="ltr">
                  {SITE}/qr/{l.slug}
                </p>
                <p className="text-slate-300 text-sm">
                  {l.scans} סריקות · עודכן{" "}
                  {new Date(l.updated_at).toLocaleString("he-IL", { timeZone: "Asia/Jerusalem" })}
                </p>
                <form action={updateTarget} className="space-y-3">
                  <input type="hidden" name="key" value={key} />
                  <input type="hidden" name="slug" value={l.slug} />
                  <label className="block text-slate-300 text-sm">לאן הקוד מפנה</label>
                  <input
                    name="target_url"
                    defaultValue={l.target_url}
                    dir="ltr"
                    className="w-full rounded-lg bg-brand-bg border border-brand-accent/30 px-3 py-2 text-white"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-brand-accent px-5 py-2 font-bold text-white"
                  >
                    שמירה
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
