export type Lang = "en" | "zh";

export const aed = (n: number | null | undefined) =>
  `AED ${Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

export const px = (id: number, w = 800) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const wa = (phone: string, text = "") => {
  const p = (phone || "").replace(/[^0-9]/g, "");
  return `https://wa.me/${p}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
};

export const AREAS = [
  "Downtown Dubai", "Dubai Marina", "JBR", "Palm Jumeirah", "Jumeirah", "Umm Suqeim", "Business Bay", "DIFC",
  "Al Barsha", "Arabian Ranches", "Emirates Hills", "JLT", "JVC", "Dubai Hills", "Mirdif", "Deira", "Bur Dubai",
  "Al Wasl", "City Walk", "Al Quoz", "Silicon Oasis", "Damac Hills",
];

export const CATEGORIES: { slug: string; en: string; zh: string; img: number; tagEn: string; tagZh: string }[] = [
  { slug: "hair", en: "Hair Styling & Cuts", zh: "剪发造型", img: 14615063, tagEn: "Blow-dry, cuts & updos", tagZh: "吹造型 · 剪发 · 盘发" },
  { slug: "color", en: "Hair Colour", zh: "染发挑染", img: 7752412, tagEn: "Balayage, highlights, gloss", tagZh: "手刷挑染 · 漂染 · 光泽" },
  { slug: "treatments", en: "Keratin & Hair Botox", zh: "角蛋白 & 头发肉毒素", img: 6503332, tagEn: "Keratin, botox, nanoplastia", tagZh: "角蛋白 · 肉毒素 · 纳米塑形" },
  { slug: "nails", en: "Nails", zh: "美甲美足", img: 3997384, tagEn: "Gel, Russian, BIAB, pedicure", tagZh: "凝胶 · 俄式 · BIAB · 修脚" },
  { slug: "lashes", en: "Lashes & Brows", zh: "睫毛眉毛", img: 8554941, tagEn: "Extensions, lift, lamination", tagZh: "嫁接 · 翘睫 · 眉毛定型" },
  { slug: "waxing", en: "Threading & Waxing", zh: "线面脱毛", img: 35103884, tagEn: "Threading, wax & sugaring", tagZh: "线面 · 蜜蜡 · 糖蜡" },
  { slug: "facials", en: "Facials & Skin", zh: "面部护理", img: 12115040, tagEn: "HydraFacial, gold, peels", tagZh: "水光 · 黄金 · 焕肤" },
  { slug: "aesthetics", en: "Aesthetics & Laser", zh: "医美激光", img: 4586708, tagEn: "Botox, fillers, laser", tagZh: "肉毒素 · 玻尿酸 · 激光" },
  { slug: "spa", en: "Massage & Moroccan Bath", zh: "按摩 & 摩洛哥浴", img: 6628658, tagEn: "Massage, hammam, scrubs", tagZh: "按摩 · 摩洛哥浴 · 磨砂" },
  { slug: "makeup", en: "Makeup", zh: "化妆", img: 37710473, tagEn: "Soft glam to bridal", tagZh: "日常妆到新娘妆" },
  { slug: "henna", en: "Henna", zh: "海娜手绘", img: 12872530, tagEn: "Traditional & bridal henna", tagZh: "传统与新娘海娜" },
  { slug: "packages", en: "Bridal & Packages", zh: "新娘 & 套餐", img: 20181205, tagEn: "Curated beauty rituals", tagZh: "精选美丽套餐" },
];

export const catName = (slug: string, lang: Lang) => {
  const c = CATEGORIES.find((x) => x.slug === slug);
  return c ? (lang === "zh" ? c.zh : c.en) : slug;
};

export const STATUS: Record<string, { en: string; zh: string; cls: string }> = {
  pending: { en: "Awaiting confirmation", zh: "待确认", cls: "bg-amber-50 text-amber-700 ring-amber-200" },
  confirmed: { en: "Confirmed", zh: "已确认", cls: "bg-sky-50 text-sky-700 ring-sky-200" },
  assigned: { en: "Stylist assigned", zh: "已派单", cls: "bg-indigo-50 text-indigo-700 ring-indigo-200" },
  on_the_way: { en: "On the way", zh: "已出发", cls: "bg-violet-50 text-violet-700 ring-violet-200" },
  arrived: { en: "Arrived", zh: "已到达", cls: "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200" },
  in_progress: { en: "In service", zh: "服务中", cls: "bg-rose-50 text-rose-700 ring-rose-200" },
  completed: { en: "Completed", zh: "已完成", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  cancelled: { en: "Cancelled", zh: "已取消", cls: "bg-stone-100 text-stone-500 ring-stone-200" },
};

export const ROLE_HOME: Record<string, string> = { admin: "/admin", partner: "/partner", staff: "/staff", customer: "/account" };

export const fmtDate = (d: Date | string | null | undefined) => {
  if (!d) return "—";
  const x = typeof d === "string" ? new Date(d) : d;
  return x.toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });
};

export const todayDubai = () => {
  const d = new Date(Date.now() + 4 * 3600 * 1000);
  return d.toISOString().slice(0, 10);
};

export const r2 = (n: number) => Math.round(n * 100) / 100;

/* ---- client-side API helpers. When the browser refuses cookies the session id is sent as a header instead. ---- */
let clientSid = "";
export const setClientSid = (s: string) => { if (typeof window !== "undefined") clientSid = s || ""; };
const sidHeader = (): Record<string, string> => (clientSid ? { "x-session": clientSid } : {});

/** fetch() for our own API that always identifies the signed-in session. */
export const api = (url: string, init: RequestInit = {}) =>
  fetch(url, { cache: "no-store", ...init, headers: { ...((init.headers as Record<string, string>) || {}), ...sidHeader() } });

export async function post<T = Record<string, unknown>>(url: string, body: unknown): Promise<T & { ok?: boolean; error?: string }> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...sidHeader() }, body: JSON.stringify(body) });
    return await res.json();
  } catch {
    return { ok: false, error: "Network error — please try again" } as T & { ok?: boolean; error?: string };
  }
}
