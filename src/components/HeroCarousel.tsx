"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "./L";
import { ArrowRight, ArrowUpRight, ChevronDown, Home, Store, Search, Star, ShieldCheck, CalendarDays, Sparkles } from "lucide-react";
import { useLang } from "./LangProvider";
import { CATEGORIES, px } from "@/lib/utils";

type B = { id: number; image: string; titleEn: string; titleZh: string; subEn: string; subZh: string; link: string };
const DUR = 7000;

export default function HeroCarousel({ banners, onDuty }: { banners: B[]; onDuty: number }) {
  const { t, lang, lhref } = useLang();
  const router = useRouter();
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [mode, setMode] = useState<"store" | "home">("store");
  const [cat, setCat] = useState("");
  const [day, setDay] = useState(0);
  const [pop, setPop] = useState<"" | "what" | "when">("");
  const box = useRef<HTMLDivElement>(null);
  const n = banners.length;
  const paused = hover || !!pop;

  useEffect(() => {
    if (paused || n < 2) return;
    const x = setTimeout(() => setI((v) => (v + 1) % n), DUR);
    return () => clearTimeout(x);
  }, [i, paused, n]);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setPop(""); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  if (!n) return null;

  const b = banners[i];
  const next = banners[(i + 1) % n];
  const days = Array.from({ length: 8 }, (_, k) => new Date(Date.now() + 4 * 3600000 + k * 86400000));
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const loc = lang === "zh" ? "zh-CN" : "en-GB";
  const dayLabel = (k: number) => (k === 0 ? t("Today", "今天") : k === 1 ? t("Tomorrow", "明天") : days[k].toLocaleDateString(loc, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }));
  const c = CATEGORIES.find((x) => x.slug === cat);
  const go = () => router.push(lhref(`/book?type=${mode}${cat ? `&cat=${cat}` : ""}&date=${iso(days[day])}`));

  return (
    <section className="relative h-[92svh] min-h-[680px] max-h-[1000px] w-full overflow-hidden bg-ink text-white" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      {banners.map((x, k) => (
        <div key={x.id} className={`absolute inset-0 transition-opacity duration-[1400ms] ${k === i ? "opacity-100" : "opacity-0"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={x.image} alt="" className={`h-full w-full object-cover ${k === i ? "kenburns" : ""}`} />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/40 to-ink/5" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-ink/45" />

      <div className="relative z-10 mx-auto max-w-7xl h-full px-5 flex flex-col">
        <div className="flex-1 flex items-center pt-24">
          <div key={i} className="max-w-2xl">
            <div className="flex items-center gap-3 text-[11px] tracking-[.32em] uppercase text-gold-light fade-up">
              <span className="h-px w-10 bg-gold-light/70" />{t("Ladies salon · Dubai", "女士沙龙 · 迪拜")}
              <span className="num text-sm tracking-normal text-white/50">{String(i + 1).padStart(2, "0")} — {String(n).padStart(2, "0")}</span>
            </div>
            <h1 className="font-display text-[44px] sm:text-7xl leading-[1.02] mt-5 text-balance fade-up" style={{ animationDelay: ".12s" }}>{lang === "zh" ? b.titleZh : b.titleEn}</h1>
            <p className="mt-5 text-base sm:text-lg text-white/75 max-w-xl font-light fade-up" style={{ animationDelay: ".24s" }}>{lang === "zh" ? b.subZh : b.subEn}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3 fade-up" style={{ animationDelay: ".36s" }}>
              <Link href={b.link} className="btn btn-gold">{t("Discover", "立即探索")} <ArrowRight size={14} /></Link>
              <Link href="/services" className="btn btn-outline text-white hover:!bg-white hover:!text-ink">{t("Menu & prices", "项目与价格")}</Link><Link href="/login?mode=register" className="btn btn-ghost text-white/85 !px-2 sm:!px-4">{t("Join free", "免费注册")} <ArrowUpRight size={14} /></Link>
            </div>
            <div className="mt-8 hidden sm:flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/70 fade-up" style={{ animationDelay: ".48s" }}>
              <span className="flex items-center gap-1.5"><Star size={13} className="fill-gold-light text-gold-light" />4.9 · 2,400+ {t("reviews", "条评价")}</span>
              <span className="flex items-center gap-1.5"><ShieldCheck size={13} className="text-gold-light" />{t("DHA-licensed · female artists", "持证经营 · 女性美容师")}</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400 pulse-ring" />{onDuty} {t("artists on duty now", "位美容师正在服务")}</span>
            </div>
          </div>
        </div>

        <button onClick={() => setI((i + 1) % n)} className="hidden xl:flex absolute right-5 top-[46%] w-72 glass-dark rounded-2xl p-3 gap-3 items-center text-left group">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={next.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] tracking-[.25em] uppercase text-gold-light">{t("Up next", "下一张")}</span>
            <span className="block font-display text-lg leading-tight line-clamp-2">{lang === "zh" ? next.titleZh : next.titleEn}</span>
          </span>
          <ArrowUpRight size={16} className="opacity-60 group-hover:opacity-100 group-hover:rotate-45 transition" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          {banners.map((x, k) => (
            <button key={x.id} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} className="py-3 flex-1 max-w-24 flex items-center"><span className="block h-[2px] w-full bg-white/25 overflow-hidden rounded">
              <span key={`${i}-${k}-${paused}`} className={`block h-full bg-gold-light ${k < i ? "w-full" : k === i ? (paused ? "w-full opacity-50" : "progress-run") : "w-0"}`} style={k === i && !paused ? { animationDuration: `${DUR}ms` } : undefined} /></span>
            </button>
          ))}
        </div>

        <div ref={box} className="relative mb-6 sm:mb-8">
          <div className="bg-white text-ink rounded-[26px] shadow-[0_30px_80px_-30px_rgba(0,0,0,.65)] p-2 grid grid-cols-2 md:grid-cols-[1.35fr_1.15fr_1fr_auto] gap-1 md:gap-0">
            <button onClick={() => setPop(pop === "what" ? "" : "what")} className="hidden md:flex items-center gap-3 rounded-[20px] px-4 py-2.5 hover:bg-cream text-left">
              {c ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={px(c.img, 120)} alt="" className="h-10 w-10 rounded-full object-cover" />
              ) : <span className="h-10 w-10 rounded-full bg-cream grid place-items-center text-gold"><Sparkles size={16} /></span>}
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] tracking-[.2em] uppercase text-gold">{t("Treatment", "项目")}</span>
                <span className="block font-display text-lg leading-tight truncate">{c ? (lang === "zh" ? c.zh : c.en) : t("All treatments", "全部项目")}</span>
              </span>
              <ChevronDown size={15} className={`text-stone-400 transition ${pop === "what" ? "rotate-180" : ""}`} />
            </button>
            <div className="col-span-2 md:col-span-1 flex items-center gap-1 p-1 md:px-3 md:border-x hairline">
              {([["store", Store, t("In salon", "到店")], ["home", Home, t("At home", "上门")]] as const).map(([k, I, l]) => (
                <button key={k} onClick={() => setMode(k)} className={`flex-1 flex items-center justify-center gap-1.5 rounded-full py-2.5 text-[11px] tracking-[.15em] uppercase transition ${mode === k ? "bg-ink text-white" : "text-stone-500 hover:bg-cream"}`}><I size={14} />{l}</button>
              ))}
            </div>
            <button onClick={() => setPop(pop === "when" ? "" : "when")} className="hidden md:flex items-center gap-3 rounded-[20px] px-4 py-2.5 hover:bg-cream text-left">
              <span className="h-10 w-10 rounded-full bg-cream grid place-items-center text-gold"><CalendarDays size={16} /></span>
              <span><span className="block text-[11px] tracking-[.2em] uppercase text-gold">{t("When", "时间")}</span><span className="block font-display text-lg leading-tight">{dayLabel(day)}</span></span>
            </button>
            <button onClick={go} className="col-span-2 md:col-span-1 btn btn-gold !rounded-[20px] md:!px-7 !py-4"><Search size={15} />{t("Check availability", "查看可约时间")}</button>
          </div>

          {pop === "what" && (
            <div className="absolute bottom-full mb-3 left-0 w-full md:w-[680px] bg-white text-ink rounded-3xl shadow-2xl p-4 slide-in z-20">
              <div className="flex items-center justify-between px-1 pb-3"><span className="font-display text-xl">{t("What would you like?", "想做什么项目？")}</span><button onClick={() => { setCat(""); setPop(""); }} className="text-[11px] tracking-widest uppercase text-gold-dark">{t("All treatments", "全部项目")}</button></div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {CATEGORIES.map((x) => (
                  <button key={x.slug} onClick={() => { setCat(x.slug); setPop(""); }} className={`flex items-center gap-2.5 rounded-2xl p-2 text-left transition ${cat === x.slug ? "bg-ink text-white" : "hover:bg-cream"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={px(x.img, 120)} alt="" className="h-10 w-10 rounded-xl object-cover" />
                    <span className="text-[13px] leading-tight">{lang === "zh" ? x.zh : x.en}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {pop === "when" && (
            <div className="absolute bottom-full mb-3 left-0 md:left-auto md:right-48 w-full md:w-[440px] bg-white text-ink rounded-3xl shadow-2xl p-4 slide-in z-20">
              <div className="font-display text-xl px-1 pb-3">{t("Choose a day", "选择日期")}</div>
              <div className="grid grid-cols-4 gap-2">
                {days.map((d, k) => (
                  <button key={k} onClick={() => { setDay(k); setPop(""); }} className={`rounded-2xl py-2.5 text-center transition ${day === k ? "bg-ink text-white" : "bg-cream/60 hover:bg-cream"}`}>
                    <div className="text-[11px] uppercase tracking-wider opacity-70">{k === 0 ? t("Today", "今天") : k === 1 ? t("Tmrw", "明天") : d.toLocaleDateString(loc, { weekday: "short", timeZone: "UTC" })}</div>
                    <div className="num text-2xl leading-tight">{d.getUTCDate()}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
