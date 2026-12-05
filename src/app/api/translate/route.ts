import { createHash } from "crypto";
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { translations } from "@/db/schema";
import { isMachine } from "@/lib/i18n";

const idOf = (lang: string, s: string) => `${lang}:${createHash("sha1").update(s).digest("hex")}`;
const decode = (s: string) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

async function google(lang: string, texts: string[]): Promise<(string | null)[]> {
  const out: (string | null)[] = new Array(texts.length).fill(null);
  let i = 0;
  while (i < texts.length) {
    let j = i;
    let chars = 0;
    while (j < texts.length && j - i < 90 && chars + texts[j].length < 4800) { chars += texts[j].length; j++; }
    if (j === i) j = i + 1;
    const body = new URLSearchParams();
    texts.slice(i, j).forEach((t) => body.append("q", t));
    try {
      const r = await fetch(`https://translate.googleapis.com/translate_a/t?client=gtx&sl=en&tl=${lang}`, {
        method: "POST",
        body,
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        signal: AbortSignal.timeout(9000),
      });
      if (r.ok) {
        const arr = await r.json();
        const list: unknown[] = Array.isArray(arr) ? arr : [arr];
        list.forEach((x, k) => {
          const v = Array.isArray(x) ? x[0] : x;
          if (typeof v === "string" && v.trim()) out[i + k] = decode(v);
        });
      }
    } catch {
      /* network / rate-limit: caller falls back to browser-side translation */
    }
    i = j;
  }
  return out;
}

/** Translate UI strings to a machine-translated locale, cached forever in Postgres. */
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const lang = String(b.lang || "");
  if (!isMachine(lang)) return Response.json({ ok: false, error: "Unsupported language" }, { status: 400 });
  const texts: string[] = Array.from(
    new Set<string>((Array.isArray(b.texts) ? b.texts : []).map((s: unknown) => String(s).trim()).filter((s: string) => s.length > 0 && s.length <= 1500))
  ).slice(0, 250);
  if (!texts.length) return Response.json({ ok: true, map: {} });

  const map: Record<string, string> = {};
  const rows = await db.select({ src: translations.src, dst: translations.dst }).from(translations).where(inArray(translations.id, texts.map((s) => idOf(lang, s))));
  for (const r of rows) map[r.src] = r.dst;

  const missing = texts.filter((s) => !(s in map));
  if (missing.length) {
    const got = await google(lang, missing);
    const ins: { id: string; lang: string; src: string; dst: string }[] = [];
    missing.forEach((s, k) => {
      const d = got[k];
      if (d) { map[s] = d; ins.push({ id: idOf(lang, s), lang, src: s, dst: d }); }
    });
    if (ins.length) await db.insert(translations).values(ins).onConflictDoNothing();
  }
  return Response.json({ ok: true, map });
}

/** Browser-side translations get saved back to the shared cache. */
export async function PUT(req: Request) {
  const b = await req.json().catch(() => ({}));
  const lang = String(b.lang || "");
  if (!isMachine(lang) || typeof b.map !== "object" || !b.map) return Response.json({ ok: false });
  const ins = Object.entries(b.map as Record<string, string>)
    .filter(([s, d]) => typeof d === "string" && s.length <= 1500 && d.length <= 3000 && d.trim())
    .slice(0, 250)
    .map(([s, d]) => ({ id: idOf(lang, s.trim()), lang, src: s.trim(), dst: d }));
  if (ins.length) await db.insert(translations).values(ins).onConflictDoNothing();
  return Response.json({ ok: true, saved: ins.length });
}
