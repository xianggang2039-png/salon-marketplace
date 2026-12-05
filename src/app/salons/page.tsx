import Link from "@/components/L";
import { and, eq, inArray } from "drizzle-orm";
import { MapPin, Clock, Star, Home, Store } from "lucide-react";
import { db } from "@/db";
import { partners, users } from "@/db/schema";
import { getT } from "@/lib/lang";
import { px, catName, wa } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SalonsPage() {
  const { t, lang } = await getT();
  const ps = await db.select().from(partners).where(eq(partners.status, "approved"));
  const team = await db.select().from(users).where(and(inArray(users.role, ["staff", "partner"]), eq(users.active, true), eq(users.showOnHome, true)));
  return (
    <div>
      <section className="relative h-[50vh] min-h-[360px] flex items-end overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={px(7750137, 1920)} alt="" className="absolute inset-0 h-full w-full object-cover kenburns" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 to-ink/20" />
        <div className="relative mx-auto max-w-7xl w-full px-6 pb-14 text-white">
          <div className="eyebrow text-gold-light">{t("Choose where — and who", "选择门店与美容师")}</div>
          <h1 className="font-display text-6xl mt-3">{t("Salons & Artists", "门店与美容师")}</h1>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-6 py-16 space-y-12">
        {ps.map((p) => {
          const members = team.filter((m) => m.partnerId === p.id && m.skills);
          return (
            <div key={p.id} className="card overflow-hidden grid lg:grid-cols-[420px_1fr]">
              <div className="img-zoom relative h-72 lg:h-auto overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image || px(7195800)} alt={p.name} className="absolute inset-0 h-full w-full object-cover" />
                <span className="absolute top-4 left-4 chip bg-white/90 text-ink">{p.type === "hq" ? t("Flagship", "旗舰店") : p.type === "freelancer" ? t("Independent artist", "独立美容师") : t("Partner salon", "合作门店")}</span>
              </div>
              <div className="p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-4xl">{p.name}</h2>
                    <div className="flex flex-wrap gap-4 text-sm text-stone-500 mt-2">
                      <span className="flex items-center gap-1"><MapPin size={14} className="text-gold" />{p.address}, {p.area}</span>
                      <span className="flex items-center gap-1"><Clock size={14} className="text-gold" />{p.openTime} – {p.closeTime}</span>
                      <span className="flex items-center gap-1"><Star size={14} className="text-gold fill-gold" />{p.rating}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {p.offersStore && <Link href={`/book?partner=${p.id}&type=store`} className="btn btn-dark btn-sm"><Store size={13} />{t("In salon", "到店")}</Link>}
                    {p.offersHome && <Link href={`/book?partner=${p.id}&type=home`} className="btn btn-gold btn-sm"><Home size={13} />{t("At home", "上门")}</Link>}
                    {p.phone && <a href={wa(p.phone)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">WhatsApp</a>}
                  </div>
                </div>
                <p className="text-stone-600 mt-4 font-light">{p.description}</p>
                {members.length > 0 && (
                  <div className="mt-8">
                    <div className="eyebrow mb-3">{t("Photo gallery", "照片相册")}</div>
                    <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                      {members.flatMap((m) => { try { const a = JSON.parse(m.photos || "[]"); return (Array.isArray(a) ? a : []).map((x: string) => ({ src: x, name: m.name, id: m.id })); } catch { return []; } }).slice(0, 12).map((ph: { src: string; name: string; id: number }, i: number) => (
                        <Link key={i} href={`/book?staff=${ph.id}&partner=${p.id}`} className="shrink-0 w-[130px] group">
                          <div className="img-zoom aspect-[3/4] rounded-2xl overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={ph.src} alt={ph.name} className="h-full w-full object-cover" />
                          </div>
                          <div className="text-[11px] mt-1.5 truncate notranslate" translate="no">{ph.name}</div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4 mt-8">
                  {members.map((m) => (
                    <Link key={m.id} href={`/book?partner=${p.id}&staff=${m.id}`} className="group text-center">
                      <div className="img-zoom aspect-square rounded-2xl overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={m.avatar || px(3993458, 400)} alt={m.name} className="h-full w-full object-cover" />
                      </div>
                      <div className="mt-2 font-medium text-sm">{m.name}</div>
                      <div className="text-[10px] tracking-wider uppercase text-gold">{m.title}</div>
                      <div className="text-[10px] text-stone-400 mt-0.5">{m.skills.split(",").map((s) => catName(s, lang)).slice(0, 2).join(" · ")}</div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
