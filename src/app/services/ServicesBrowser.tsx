"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "@/components/L";
import { Clock, Home, Search, LayoutGrid, List, ChevronDown, ArrowRight, X } from "lucide-react";
import { ServiceScrollCard, ScrollRow } from "@/components/Rails";
import { useLang } from "@/components/LangProvider";
import { CATEGORIES, aed, px } from "@/lib/utils";

type S = { id: number; category: string; nameEn: string; nameZh: string; descEn: string; descZh: string; price: number; duration: number; image: string; home: boolean; popular: boolean };
const PREVIEW = 3;

export default function ServicesBrowser({ services, initialCat, initialQ, initialHome }: { services: S[]; initialCat: string; initialQ: string; initialHome: boolean }) {
  const { t, lang, lhref } = useLang();
  const [cat, setCat] = useState(initialCat);
  const [q, setQ] = useState(initialQ);
  const [home, setHome] = useState(initialHome);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [open, setOpen] = useState<Record<string, boolean>>({});
  useEffect(() => setCat(initialCat), [initialCat]);

  const nm = (s: S) => (lang === "zh" ? s.nameZh : s.nameEn);
  const filtered = useMemo(() => services.filter((s) => (!home || s.home) && (!q || `${s.nameEn} ${s.nameZh}`.toLowerCase().includes(q.toLowerCase()))), [services, home, q]);
  const cats = CATEGORIES.filter((c) => (!cat || c.slug === cat) && filtered.some((s) => s.category === c.slug));
  const hero = CATEGORIES.find((c) => c.slug === cat);
  const pick = (slug: string) => { setCat(slug); window.history.replaceState(null, "", lhref(slug ? `/services?cat=${slug}` : "/services")); window.scrollTo({ top: 0, behavior: "smooth" }); };

  return (
    <div>
      <section className="relative h-[44vh] min-h-[340px] flex items-end overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={cat} src={px(hero?.img || 7195801, 1920)} alt="" className="absolute inset-0 h-full w-full object-cover kenburns" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/40 to-ink/30" />
        <div className="relative mx-auto max-w-7xl w-full px-5 pb-12 text-white">
          <div className="eyebrow text-gold-light">{t("Price list · AED · excl. 5% VAT", "价目表 · AED · 不含 5% 增值税")}</div>
          <h1 className="font-display text-5xl sm:text-6xl mt-3">{hero ? (lang === "zh" ? hero.zh : hero.en) : t("The Lumière Menu", "Lumière 服务菜单")}</h1>
          <p className="text-white/70 mt-2">{hero ? (lang === "zh" ? hero.tagZh : hero.tagEn) : t(`${services.length} treatments across ${CATEGORIES.length} categories`, `${CATEGORIES.length} 大类 · ${services.length} 个项目`)}</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-10 grid lg:grid-cols-[250px_1fr] gap-10">
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-6">
            <div className="relative"><Search size={14} className="absolute left-3 top-3 text-stone-400" /><input className="input pl-8" placeholder={t("Search treatments…", "搜索项目…")} value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <div>
              <div className="eyebrow mb-3">{t("Categories", "分类")}</div>
              <button onClick={() => pick("")} className={`w-full flex justify-between px-3 py-2 rounded-xl text-sm ${!cat ? "bg-ink text-white" : "hover:bg-cream"}`}><span>{t("All treatments", "全部项目")}</span><span className="opacity-60">{filtered.length}</span></button>
              {CATEGORIES.map((c) => (
                <button key={c.slug} onClick={() => pick(c.slug)} className={`w-full flex justify-between px-3 py-2 rounded-xl text-sm ${cat === c.slug ? "bg-ink text-white" : "hover:bg-cream"}`}><span className="text-left">{lang === "zh" ? c.zh : c.en}</span><span className="opacity-60">{filtered.filter((s) => s.category === c.slug).length}</span></button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer py-1.5"><input type="checkbox" aria-label="Home service only" className="h-4 w-4 accent-[#92703f]" checked={home} onChange={(e) => setHome(e.target.checked)} /><Home size={14} className="text-gold" />{t("Home service only", "仅看可上门")}</label>
            <div className="rounded-2xl bg-ink text-white p-5">
              <div className="font-display text-xl">{t("Not sure what to book?", "不知道选什么？")}</div>
              <p className="text-xs text-white/60 mt-1">{t("Chat with our concierge for a free consultation.", "联系管家，免费咨询。")}</p>
              <a href="https://wa.me/971501110001" target="_blank" rel="noreferrer" className="btn btn-gold btn-sm mt-4 w-full">WhatsApp</a>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="lg:hidden space-y-3 mb-6">
            <div className="relative"><Search size={14} className="absolute left-3 top-3 text-stone-400" /><input className="input pl-8" placeholder={t("Search treatments…", "搜索项目…")} value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              <button onClick={() => pick("")} className={`chip px-3 py-1.5 whitespace-nowrap ${!cat ? "bg-ink text-white" : "bg-white border hairline"}`}>{t("All", "全部")}</button>
              {CATEGORIES.map((c) => <button key={c.slug} onClick={() => pick(c.slug)} className={`chip px-3 py-1.5 whitespace-nowrap ${cat === c.slug ? "bg-ink text-white" : "bg-white border hairline"}`}>{lang === "zh" ? c.zh : c.en}</button>)}
            </div>
          </div>
          <div className="mb-8">
            <div className="flex items-end justify-between gap-4 mb-3">
              <div><div className="eyebrow">{t("Scroll the menu", "横向浏览")}</div><h2 className="font-display text-3xl">{cat ? (CATEGORIES.find((c) => c.slug === cat)?.[lang === "zh" ? "zh" : "en"] as string) : t("All treatments", "全部项目")}</h2></div>
              <span className="text-xs text-stone-400 hidden sm:block">{t("swipe / drag →", "左右滑动 →")}</span>
            </div>
            <ScrollRow>
              {(cat ? filtered.filter((s) => s.category === cat) : filtered.filter((s) => s.popular).concat(filtered.filter((s) => !s.popular))).slice(0, 24).map((s) => <ServiceScrollCard key={s.id} s={s} />)}
            </ScrollRow>
          </div>
          <div className="flex items-center justify-between mb-6">
            <div className="text-sm text-stone-500 flex items-center gap-2">
              {filtered.filter((s) => !cat || s.category === cat).length} {t("treatments", "个项目")}
              {(q || home) && <button onClick={() => { setQ(""); setHome(false); }} className="chip bg-cream"><X size={11} />{t("Clear filters", "清除筛选")}</button>}
            </div>
            <div className="inline-flex rounded-full bg-cream p-1">
              <button onClick={() => setView("grid")} aria-label="Grid view" className={`p-2.5 rounded-full ${view === "grid" ? "bg-ink text-white" : ""}`}><LayoutGrid size={15} /></button>
              <button onClick={() => setView("list")} aria-label="List view" className={`p-2.5 rounded-full ${view === "list" ? "bg-ink text-white" : ""}`}><List size={15} /></button>
            </div>
          </div>

          <div className="space-y-16">
            {cats.map((c) => {
              const list = filtered.filter((s) => s.category === c.slug);
              const expanded = !!open[c.slug] || !!q;
              const shown = expanded ? list : list.slice(0, PREVIEW);
              return (
                <section key={c.slug}>
                  {!cat && (
                    <div className="flex items-end justify-between gap-4 mb-6 pb-4 border-b hairline">
                      <div className="flex items-center gap-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={px(c.img, 160)} alt="" className="h-14 w-14 rounded-2xl object-cover" />
                        <div><h2 className="font-display text-3xl sm:text-4xl leading-none">{lang === "zh" ? c.zh : c.en}</h2><div className="text-xs text-stone-500 mt-1">{lang === "zh" ? c.tagZh : c.tagEn}</div></div>
                      </div>
                      <button onClick={() => pick(c.slug)} className="text-[11px] tracking-[.2em] uppercase text-gold-dark flex items-center gap-1 shrink-0 py-2">{t("Open", "进入")}<ArrowRight size={12} /></button>
                    </div>
                  )}
                  {view === "grid" ? (
                    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                      {shown.map((s) => (
                        <div key={s.id} className="card overflow-hidden group flex flex-col card-hover expand">
                          <div className="img-zoom relative aspect-[4/3] overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={s.image} alt={s.nameEn} className="h-full w-full object-cover" />
                            <div className="absolute top-3 left-3 flex gap-1.5">{s.popular && <span className="chip bg-gold text-white">★ {t("Signature", "招牌")}</span>}{s.home && <span className="chip bg-white/90 text-ink"><Home size={11} />{t("At home", "上门")}</span>}</div>
                          </div>
                          <div className="p-5 flex flex-col flex-1">
                            <h3 className="font-display text-[22px] leading-tight">{nm(s)}</h3>
                            <p className="text-xs text-stone-500 mt-2 line-clamp-2 flex-1">{lang === "zh" ? s.descZh : s.descEn}</p>
                            <div className="flex items-center justify-between mt-4 pt-4 border-t hairline">
                              <div><div className="text-gold-dark font-medium">{aed(s.price)}</div><div className="text-[11px] text-stone-400 flex items-center gap-1"><Clock size={11} />{s.duration} {t("min", "分钟")}</div></div>
                              <Link href={`/book?service=${s.id}${s.home ? "" : "&type=store"}`} className="btn btn-dark btn-sm">{t("Book", "预约")}</Link>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="card divide-y divide-gold/15 overflow-hidden">
                      {shown.map((s) => (
                        <div key={s.id} className="flex items-center gap-4 p-4 hover:bg-ivory expand">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={s.image.replace("w=800", "w=200")} alt="" className="h-14 w-14 rounded-xl object-cover shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="font-display text-xl leading-tight">{nm(s)} {s.popular && <span className="text-gold text-sm">★</span>}</div>
                            <div className="text-[11px] text-stone-400 flex items-center gap-2"><Clock size={11} />{s.duration} {t("min", "分钟")}{s.home && <><span>·</span><Home size={11} />{t("At home", "上门")}</>}</div>
                          </div>
                          <div className="hidden sm:block flex-1 border-b border-dotted border-stone-300 mx-2" />
                          <div className="text-gold-dark font-medium shrink-0">{aed(s.price)}</div>
                          <Link href={`/book?service=${s.id}${s.home ? "" : "&type=store"}`} className="btn btn-outline btn-sm shrink-0">{t("Book", "预约")}</Link>
                        </div>
                      ))}
                    </div>
                  )}
                  {!expanded && list.length > PREVIEW && (
                    <button onClick={() => setOpen({ ...open, [c.slug]: true })} className="mt-6 mx-auto flex items-center gap-2 btn btn-outline btn-sm">{t(`Show all ${list.length}`, `展开全部 ${list.length} 项`)}<ChevronDown size={13} /></button>
                  )}
                </section>
              );
            })}
            {!cats.length && <div className="text-center text-stone-400 py-20">{t("No treatments found", "未找到项目")}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
