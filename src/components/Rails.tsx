"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "./L";
import { ArrowRight, ChevronLeft, ChevronRight, Star, Home, Clock, Sparkles } from "lucide-react";
import { useLang } from "./LangProvider";
import { Avatar } from "./ui";
import { aed, catName, px } from "@/lib/utils";

type S = { id: number; category: string; nameEn: string; nameZh: string; price: number; duration: number; image: string; home: boolean; popular: boolean };
type A = { id: number; name: string; avatar: string; title: string; rating: number; partnerId: number | null; skills: string; onDuty: boolean };

/** Scroll row with arrows that appear whenever the content is wider than the track (works on phone, tablet and desktop). */
export function ScrollRow({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const check = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  }, []);
  useEffect(() => {
    check();
    const el = ref.current;
    if (!el) return;
    el.addEventListener("scroll", check, { passive: true });
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => { el.removeEventListener("scroll", check); ro.disconnect(); };
  }, [check]);
  const go = (dir: number) => ref.current?.scrollBy({ left: dir * Math.max(240, ref.current.clientWidth * 0.8), behavior: "smooth" });
  return (
    <div className={`relative group/row ${className}`}>
      <div ref={ref} className="flex gap-4 sm:gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2 scroll-smooth">{children}</div>
      {!edges.start && <button onClick={() => go(-1)} aria-label="Scroll left" className="hidden sm:grid absolute -left-3 lg:-left-5 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/95 backdrop-blur shadow-xl grid place-items-center border hairline text-ink hover:bg-ink hover:text-white transition z-10"><ChevronLeft size={19} /></button>}
      {!edges.end && <button onClick={() => go(1)} aria-label="Scroll right" className="hidden sm:grid absolute -right-3 lg:-right-5 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/95 backdrop-blur shadow-xl grid place-items-center border hairline text-ink hover:bg-ink hover:text-white transition z-10"><ChevronRight size={19} /></button>}
    </div>
  );
}

/* ---------- treatments scroll row (used on home + services) ---------- */
export function ServiceScrollCard({ s }: { s: S }) {
  const { t, lang } = useLang();
  return (
    <Link href={`/book?service=${s.id}`} className="snap-start shrink-0 w-[172px] sm:w-[212px] group">
      <div className="img-zoom relative overflow-hidden rounded-[1.4rem] aspect-[4/5]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={s.image} alt={s.nameEn} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent" />
        {s.home && <span className="absolute top-3 left-3 chip glass-dark"><Home size={11} />{t("Home", "上门")}</span>}
        <div className="absolute bottom-0 inset-x-0 p-3.5 text-white">
          <div className="text-[11px] tracking-[.2em] uppercase text-gold-light">{catName(s.category, lang)}</div>
          <div className="font-display text-lg leading-tight line-clamp-2 mt-0.5">{lang === "zh" ? s.nameZh : s.nameEn}</div>
          <div className="flex items-center justify-between mt-1.5 text-xs">
            <span className="text-gold-light">{aed(s.price)}</span>
            <span className="flex items-center gap-1 text-white/60"><Clock size={10} />{s.duration}′</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

/* ---------- staff / artist scroll card ---------- */
export function ArtistScrollCard({ a }: { a: A }) {
  const { t, lang } = useLang();
  return (
    <Link href={`/book?staff=${a.id}&partner=${a.partnerId}`} className="snap-start shrink-0 w-[168px] sm:w-[200px] group">
      <div className="img-zoom relative overflow-hidden rounded-[1.4rem] aspect-[3/4]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={a.avatar} alt={a.name} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" />
        {a.onDuty && <span className="absolute top-3 left-3 chip bg-white/95 text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{t("On duty", "在岗")}</span>}
        <span className="absolute top-3 right-3 chip glass-dark"><Star size={10} className="fill-gold-light text-gold-light" />{a.rating.toFixed(1)}</span>
        <div className="absolute bottom-0 inset-x-0 p-3.5 text-white">
          <div className="font-display text-xl leading-tight notranslate" translate="no">{a.name}</div>
          <div className="text-[11px] tracking-[.18em] uppercase text-gold-light mt-0.5 truncate">{a.title}</div>
          <div className="flex gap-1 mt-2 flex-wrap">{a.skills.split(",").filter(Boolean).slice(0, 2).map((s) => <span key={s} className="chip glass-dark !text-[11px] !py-0.5">{catName(s, lang)}</span>)}</div>
        </div>
      </div>
    </Link>
  );
}

/* ---------- small photo tile (galleries / salons) ---------- */
export function PhotoTile({ src, title, sub, href }: { src: string; title: string; sub?: string; href: string }) {
  return (
    <Link href={href} className="snap-start shrink-0 w-[150px] sm:w-[196px] group">
      <div className="img-zoom relative overflow-hidden rounded-2xl aspect-[4/3]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={title} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
        <div className="absolute bottom-0 inset-x-0 p-3 text-white">
          <div className="font-display text-lg leading-tight line-clamp-1">{title}</div>
          {sub && <div className="text-[11px] text-white/70 mt-0.5 line-clamp-1">{sub}</div>}
        </div>
      </div>
    </Link>
  );
}

/* ---------- one full horizontal rail with heading ---------- */
export function Rail({ eyebrow, title, link, linkLabel, more, children }: { eyebrow?: string; title: string; link?: string; linkLabel?: string; more?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div className="min-w-0">
          {eyebrow && <div className="eyebrow">{eyebrow}</div>}
          <h2 className="section-title mt-2 text-balance">{title}</h2>
        </div>
        {more}
        {link && (
          <Link href={link} className="group inline-flex items-center gap-2 text-[11px] tracking-[.2em] uppercase text-gold-dark shrink-0">
            {linkLabel}
            <span className="h-9 w-9 rounded-full border border-gold/40 grid place-items-center transition group-hover:bg-gold group-hover:border-gold group-hover:text-white"><ArrowRight size={13} /></span>
          </Link>
        )}
      </div>
      <ScrollRow>{children}</ScrollRow>
    </div>
  );
}

/* ---------- staff rail used on the homepage ---------- */
export function ArtistRail({ artists, eyebrow, title }: { artists: A[]; eyebrow: string; title: string }) {
  const { t } = useLang();
  return (
    <Rail eyebrow={eyebrow} title={title} link="/salons" linkLabel={t("All artists", "全部美容师")}>
      {artists.map((a) => <ArtistScrollCard key={a.id} a={a} />)}
      {!artists.length && <div className="text-sm text-stone-400 py-10">{t("No artist photos yet — add them in Admin → Staff.", "暂无美容师照片，可在总后台 → 员工 中添加。")}</div>}
    </Rail>
  );
}

/* ---------- treatments rail used on the homepage and services page ---------- */
export function ServiceRail({ services, eyebrow, title, link, linkLabel }: { services: S[]; eyebrow?: string; title: string; link?: string; linkLabel?: string }) {
  return (
    <Rail eyebrow={eyebrow} title={title} link={link} linkLabel={linkLabel}>
      {services.map((s) => <ServiceScrollCard key={s.id} s={s} />)}
    </Rail>
  );
}

/* ---------- gallery rail (any images) ---------- */
export function GalleryRail({ items, eyebrow, title, more }: { items: { src: string; title: string; sub?: string; href: string }[]; eyebrow?: string; title: string; more?: ReactNode }) {
  return (
    <Rail eyebrow={eyebrow} title={title} more={more}>{items.map((i, k) => <PhotoTile key={k} {...i} />)}</Rail>
  );
}

/* ---------- compact avatars row (e.g. on duty) ---------- */
export function AvatarRail({ people, label }: { people: { id: number; name: string; avatar: string; title?: string; partnerId: number | null }[]; label: string }) {
  return (
    <div>
      <div className="eyebrow mb-3">{label}</div>
      <ScrollRow className="!gap-3">
        {people.map((p) => (
          <Link key={p.id} href={`/book?staff=${p.id}&partner=${p.partnerId}`} className="snap-start shrink-0 flex items-center gap-2.5 rounded-2xl border hairline bg-white pr-4 pl-2 py-2 hover:border-gold transition">
            <Avatar src={p.avatar} name={p.name} size={36} />
            <div className="min-w-0"><div className="text-xs font-medium truncate notranslate" translate="no">{p.name}</div><div className="text-[11px] text-stone-500 flex items-center gap-1"><Sparkles size={9} className="text-gold" />{p.title || ""}</div></div>
          </Link>
        ))}
      </ScrollRow>
    </div>
  );
}
