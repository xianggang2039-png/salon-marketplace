"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "./L";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Home, Plus, Minus, Star, Quote, Check, Copy, Gem, Crown, Wallet, Gift, Sparkles } from "lucide-react";
import { useLang } from "./LangProvider";
import { Avatar, StatusBadge } from "./ui";
import { CATEGORIES, aed, catName, px } from "@/lib/utils";

type S = { id: number; category: string; nameEn: string; nameZh: string; price: number; duration: number; image: string; home: boolean; popular: boolean };

/* ---------- Section header with editorial numbering ---------- */
export function SectionHead({ n, eyebrow, title, desc, link, linkLabel, light, children }: { n?: string; eyebrow: string; title: string; desc?: string; link?: string; linkLabel?: string; light?: boolean; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
      <div className="max-w-2xl">
        <div className={`flex items-center gap-3 text-[11px] tracking-[.3em] uppercase ${light ? "text-gold-light" : "text-gold"}`}>
          {n && <span className="num text-[15px] tracking-normal">{n}</span>}
          <span className={`h-px w-8 ${light ? "bg-gold-light/60" : "bg-gold/50"}`} />{eyebrow}
        </div>
        <h2 className="section-title mt-4 text-balance">{title}</h2>
        {desc && <p className={`mt-4 font-light leading-relaxed ${light ? "text-white/65" : "text-stone-500"}`}>{desc}</p>}
      </div>
      {children}
      {link && (
        <Link href={link} className={`group inline-flex items-center gap-3 text-[11px] tracking-[.22em] uppercase ${light ? "text-gold-light" : "text-gold-dark"}`}>
          {linkLabel}
          <span className="h-10 w-10 rounded-full border border-current grid place-items-center transition group-hover:bg-gold group-hover:border-gold group-hover:text-white"><ArrowRight size={14} /></span>
        </Link>
      )}
    </div>
  );
}

/* ---------- Category rail (story rings) ---------- */
export function CategoryRail({ stats }: { stats: Record<string, { n: number; min: number }> }) {
  const { t, lang } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const go = (d: number) => ref.current?.scrollBy({ left: d * 320, behavior: "smooth" });
  return (
    <div className="relative">
      <div ref={ref} className="flex lg:justify-between gap-4 overflow-x-auto no-scrollbar snap-x py-1">
        {CATEGORIES.map((c) => (
          <Link key={c.slug} href={`/services?cat=${c.slug}`} className="snap-start shrink-0 w-[86px] text-center group">
            <div className="story-ring rounded-full p-[2px]">
              <div className="rounded-full p-[3px] bg-ivory overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={px(c.img, 220)} alt="" className="aspect-square w-full rounded-full object-cover transition duration-500 group-hover:scale-110" />
              </div>
            </div>
            <div className="mt-2.5 text-[12px] leading-tight font-medium group-hover:text-gold-dark transition">{lang === "zh" ? c.zh : c.en}</div>
            <div className="text-[10.5px] text-stone-400 mt-0.5">{t("from", "起")} {aed(stats[c.slug]?.min || 0)}</div>
          </Link>
        ))}
      </div>
      <button onClick={() => go(-1)} className="lg:hidden hidden sm:grid absolute -left-3 top-8 h-9 w-9 rounded-full bg-white shadow-lg place-items-center"><ChevronLeft size={16} /></button>
      <button onClick={() => go(1)} className="lg:hidden hidden sm:grid absolute -right-3 top-8 h-9 w-9 rounded-full bg-white shadow-lg place-items-center"><ChevronRight size={16} /></button>
    </div>
  );
}

/* ---------- Welcome back (signed-in customers) ---------- */
export function WelcomeBack({ name, avatar, booking }: { name: string; avatar: string; booking: { date: string; time: string; services: string; staff: string; staffAvatar: string; status: string; today: boolean } | null }) {
  const { t } = useLang();
  return (
    <div className="card px-4 py-3.5 sm:px-5 flex flex-wrap items-center gap-4">
      <Avatar src={booking?.staffAvatar || avatar} name={booking?.staff || name} size={46} />
      <div className="flex-1 min-w-[200px]">
        <div className="text-[10px] tracking-[.22em] uppercase text-gold">{t(`Welcome back, ${name.split(" ")[0]}`, `欢迎回来，${name}`)}</div>
        <div className="font-display text-xl leading-tight truncate">{booking ? `${booking.today ? t("Today", "今天") : booking.date} · ${booking.time} — ${booking.services}` : t("Ready for your next ritual?", "准备好下一次护理了吗？")}</div>
        {booking && <div className="text-xs text-stone-500">{booking.staff ? t(`with ${booking.staff}`, `美容师：${booking.staff}`) : t("Your artist is being assigned", "正在为您分配美容师")}</div>}
      </div>
      {booking && <StatusBadge s={booking.status} />}
      <Link href={booking ? "/account?tab=bookings" : "/book"} className="btn btn-dark btn-sm">{booking ? t("Track", "查看进度") : t("Book", "预约")} <ArrowRight size={13} /></Link>
    </div>
  );
}

/* ---------- Experience cards ---------- */
export function ModeCard({ img, kicker, icon, title, desc, stats, points, href, cta }: { img: string; kicker: string; icon: ReactNode; title: string; desc: string; stats: [string, string][]; points: string[]; href: string; cta: string }) {
  return (
    <Link href={href} className="group card overflow-hidden flex flex-col card-hover">
      <div className="relative aspect-[16/9] overflow-hidden img-zoom">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/5 to-transparent" />
        <span className="absolute top-5 left-5 chip glass-dark !px-3 !py-1.5 tracking-[.15em] uppercase text-[10px]">{icon}{kicker}</span>
        <h3 className="absolute bottom-0 inset-x-0 p-6 font-display text-3xl sm:text-4xl leading-tight text-white text-balance">{title}</h3>
      </div>
      <div className="p-6 flex-1 flex flex-col">
        <p className="text-stone-500 text-sm leading-relaxed">{desc}</p>
        <div className="grid grid-cols-3 mt-6 border-y hairline divide-x divide-gold/15">
          {stats.map(([v, l]) => (
            <div key={l} className="py-4 px-2 text-center">
              <div className="num text-[28px] leading-none">{v}</div>
              <div className="text-[10px] tracking-[.14em] uppercase text-stone-400 mt-1.5">{l}</div>
            </div>
          ))}
        </div>
        <ul className="mt-5 space-y-2.5 text-sm flex-1">{points.map((p) => <li key={p} className="flex items-center gap-2.5"><span className="h-5 w-5 rounded-full bg-gold/10 grid place-items-center"><Check size={11} className="text-gold-dark" /></span>{p}</li>)}</ul>
        <div className="mt-6 flex items-center justify-between">
          <span className="text-[11px] tracking-[.22em] uppercase text-gold-dark">{cta}</span>
          <span className="h-11 w-11 rounded-full bg-ink text-white grid place-items-center transition group-hover:bg-gold"><ArrowRight size={16} /></span>
        </div>
      </div>
    </Link>
  );
}

export function MiniTile({ img, title, sub, href }: { img: string; title: string; sub: string; href: string }) {
  return (
    <Link href={href} className="group flex items-center gap-4 rounded-2xl bg-white border hairline p-2.5 pr-5 card-hover">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={img} alt="" className="h-16 w-16 rounded-xl object-cover" />
      <div className="flex-1 min-w-0"><div className="font-display text-xl leading-tight">{title}</div><div className="text-xs text-stone-500 truncate">{sub}</div></div>
      <ArrowUpRight size={18} className="text-gold shrink-0 transition group-hover:rotate-45" />
    </Link>
  );
}

/* ---------- Trending bento with filters ---------- */
const GROUPS = [
  { k: "top", en: "Trending", zh: "热门", cats: [] as string[] },
  { k: "hair", en: "Hair", zh: "美发", cats: ["hair", "color", "treatments"] },
  { k: "nails", en: "Nails", zh: "美甲", cats: ["nails"] },
  { k: "lash", en: "Lashes & Brows", zh: "睫毛眉毛", cats: ["lashes", "waxing"] },
  { k: "skin", en: "Skin & Spa", zh: "皮肤与水疗", cats: ["facials", "aesthetics", "spa"] },
  { k: "glam", en: "Makeup & Henna", zh: "化妆与海娜", cats: ["makeup", "henna", "packages"] },
];

export function TrendingGrid({ services }: { services: S[] }) {
  const { t, lang } = useLang();
  const [g, setG] = useState("top");
  const grp = GROUPS.find((x) => x.k === g)!;
  const list = (g === "top" ? services.filter((s) => s.popular) : services.filter((s) => grp.cats.includes(s.category)).sort((a, b) => Number(b.popular) - Number(a.popular))).slice(0, 5);
  return (
    <div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar mb-7">
        {GROUPS.map((x) => (
          <button key={x.k} onClick={() => setG(x.k)} className={`chip px-4 py-2 text-xs whitespace-nowrap border transition ${g === x.k ? "bg-ink text-white border-ink" : "border-gold/25 hover:border-gold bg-white"}`}>{lang === "zh" ? x.zh : x.en}</button>
        ))}
      </div>
      <div key={g} className="grid grid-cols-2 lg:grid-cols-4 lg:auto-rows-[250px] gap-4 expand">
        {list.map((s, k) => (
          <Link key={s.id} href={`/book?service=${s.id}`} className={`group relative overflow-hidden rounded-[1.6rem] img-zoom ${k === 0 ? "col-span-2 lg:row-span-2 aspect-[4/3] lg:aspect-auto" : "aspect-[4/5] lg:aspect-auto"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
            <span className="absolute top-4 left-4 num text-white/90 text-lg">{String(k + 1).padStart(2, "0")}</span>
            {s.home && <span className="absolute top-4 right-4 chip glass-dark"><Home size={11} />{t("At home", "上门")}</span>}
            <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 text-white">
              <div className="text-[10px] tracking-[.2em] uppercase text-gold-light">{catName(s.category, lang)}</div>
              <div className={`font-display leading-tight mt-1 ${k === 0 ? "text-3xl sm:text-[40px]" : "text-lg sm:text-xl"}`}>{lang === "zh" ? s.nameZh : s.nameEn}</div>
              <div className="flex items-center justify-between mt-2 text-sm">
                <span><span className="text-gold-light">{aed(s.price)}</span><span className="text-white/60"> · {s.duration} {t("min", "分钟")}</span></span>
                <span className="h-9 w-9 rounded-full bg-white text-ink grid place-items-center opacity-0 translate-y-2 transition group-hover:opacity-100 group-hover:translate-y-0"><ArrowRight size={15} /></span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t hairline pt-6">
        <p className="text-sm text-stone-500">{t(`${services.length} treatments · prices in AED, excl. 5% VAT`, `共 ${services.length} 个项目 · AED 计价，不含 5% 增值税`)}</p>
        <Link href="/services" className="btn btn-dark btn-sm">{t("Explore the full menu", "浏览完整菜单")} <ArrowRight size={13} /></Link>
      </div>
    </div>
  );
}

/* ---------- Slider ---------- */
export function Slider({ children, n, title, eyebrow, link, linkLabel }: { children: ReactNode; n?: string; title: string; eyebrow: string; link?: string; linkLabel?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = (d: number) => ref.current?.scrollBy({ left: d * (ref.current.clientWidth * 0.8), behavior: "smooth" });
  return (
    <div>
      <SectionHead n={n} eyebrow={eyebrow} title={title}>
        <div className="flex items-center gap-2">
          {link && <Link href={link} className="hidden sm:inline-flex text-[11px] tracking-[.22em] uppercase text-gold-dark mr-3 items-center gap-1">{linkLabel}<ArrowRight size={13} /></Link>}
          <button onClick={() => go(-1)} aria-label="Previous" className="h-11 w-11 rounded-full border border-gold/30 grid place-items-center hover:bg-ink hover:text-white transition"><ChevronLeft size={18} /></button>
          <button onClick={() => go(1)} aria-label="Next" className="h-11 w-11 rounded-full border border-gold/30 grid place-items-center hover:bg-ink hover:text-white transition"><ChevronRight size={18} /></button>
        </div>
      </SectionHead>
      <div ref={ref} className="flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2">{children}</div>
    </div>
  );
}

export function ArtistCard({ a }: { a: { id: number; name: string; avatar: string; title: string; rating: number; partnerId: number | null; skills: string; onDuty: boolean } }) {
  const { t, lang } = useLang();
  return (
    <Link href={`/book?staff=${a.id}&partner=${a.partnerId}`} className="snap-start shrink-0 w-[200px] sm:w-[224px] group">
      <div className="relative overflow-hidden rounded-[1.5rem] aspect-[3/4] img-zoom">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={a.avatar} alt={a.name} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
        {a.onDuty && <span className="absolute top-3 left-3 chip bg-white/95 text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{t("On duty", "在岗")}</span>}
        <span className="absolute top-3 right-3 chip glass-dark"><Star size={10} className="fill-gold-light text-gold-light" />{a.rating.toFixed(1)}</span>
        <div className="absolute bottom-0 inset-x-0 p-4 text-white">
          <div className="font-display text-2xl leading-tight notranslate" translate="no">{a.name}</div>
          <div className="text-[10px] tracking-[.2em] uppercase text-gold-light mt-0.5">{a.title}</div>
        </div>
      </div>
      <div className="flex flex-wrap gap-1 mt-3">{a.skills.split(",").filter(Boolean).slice(0, 3).map((s) => <span key={s} className="chip bg-cream text-[10px]">{catName(s, lang)}</span>)}</div>
    </Link>
  );
}

/* ---------- Membership band ---------- */
export function CopyCode({ code, label }: { code: string; label: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard?.writeText(code).catch(() => {}); setOk(true); setTimeout(() => setOk(false), 1600); }} className="group flex items-center gap-3 rounded-xl border border-dashed border-gold/50 px-4 py-2.5 text-left hover:bg-white/5 transition">
      <span className="font-mono text-sm tracking-[.2em] text-gold-light notranslate" translate="no">{code}</span>
      <span className="text-xs text-white/60">{label}</span>
      {ok ? <Check size={14} className="text-emerald-400" /> : <Copy size={13} className="text-white/40 group-hover:text-white" />}
    </button>
  );
}

export function MembershipBand() {
  const { t } = useLang();
  const tiers: [string, string][] = [["Silver", "from-stone-200 to-stone-400"], ["Gold", "from-gold-light to-gold"], ["Platinum", "from-slate-300 to-slate-500"], ["Black", "from-stone-700 to-ink"]];
  return (
    <div className="grid lg:grid-cols-[1.1fr_1fr] gap-14 items-center">
      <div>
        <SectionHead light n="04" eyebrow="Lumière Privé" title={t("Membership that rewards beauty", "让美丽更有回报")} desc={t("Earn a point for every dirham, rise through four tiers automatically and unlock up to 15% off, priority booking and birthday gifts.", "每消费 1 迪拉姆积 1 分，四个等级自动升级，最高享 85 折、优先预约与生日礼。")} />
        <div className="grid sm:grid-cols-3 gap-3 -mt-2">
          {([[Gem, t("1 pt / AED", "1 分 / AED"), t("4 tiers, auto-upgrade", "四级自动升级")], [Wallet, t("+15% credit", "储值赠 15%"), t("on AED 1,000 cards", "充 AED 1,000")], [Gift, t("Birthday gift", "生日礼遇"), t("every year", "每年一次")]] as const).map(([I, a, b]) => (
            <div key={a} className="glass rounded-2xl p-4"><I size={18} className="text-gold-light" strokeWidth={1.5} /><div className="font-display text-xl mt-2">{a}</div><div className="text-[11px] text-white/55">{b}</div></div>
          ))}
        </div>
        <div className="mt-8">
          <div className="text-[10px] tracking-[.25em] uppercase text-white/45 mb-3">{t("This month · tap to copy", "本月优惠 · 点击复制")}</div>
          <div className="flex flex-wrap gap-2">
            <CopyCode code="WELCOME15" label={t("15% off first visit", "首单 85 折")} />
            <CopyCode code="HOME30" label={t("AED 30 off home visits over 250", "上门满 250 减 30")} />
          </div>
        </div>
        <div className="flex flex-wrap gap-3 mt-8">
          <Link href="/login" className="btn btn-gold">{t("Join free · get AED 20", "免费加入 · 领 AED 20")}</Link>
          <Link href="/membership" className="btn btn-outline text-white hover:!bg-white hover:!text-ink">{t("Compare tiers", "查看等级权益")}</Link>
        </div>
      </div>
      <div className="fan relative h-[300px] sm:h-[380px]">
        {tiers.map(([n, g], k) => (
          <div key={n} className={`fan-card w-[250px] sm:w-[300px] aspect-[1.6/1] rounded-2xl p-5 text-white shadow-2xl bg-gradient-to-br ${g} flex flex-col justify-between`}>
            <div className="flex justify-between"><span className="font-display tracking-[.2em] notranslate" translate="no">LUMIÈRE</span>{k === 3 ? <Crown size={18} /> : <Gem size={18} />}</div>
            <div><div className="text-[9px] tracking-[.3em] opacity-80">PRIVÉ MEMBER</div><div className="font-display text-3xl">{n}</div></div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Reviews ---------- */
export function RatingSummary() {
  const { t } = useLang();
  const dist: [number, number][] = [[5, 92], [4, 6], [3, 1], [2, 1], [1, 0]];
  return (
    <div className="card p-7 flex flex-col">
      <div className="flex items-end gap-4">
        <div className="num text-[76px] leading-[.8]">4.9</div>
        <div className="pb-1"><div className="flex text-gold">{Array.from({ length: 5 }).map((_, k) => <Star key={k} size={15} className="fill-gold" />)}</div><div className="text-xs text-stone-500 mt-1">{t("2,400+ verified reviews", "2,400+ 条真实评价")}</div></div>
      </div>
      <div className="mt-6 space-y-2">
        {dist.map(([s, p]) => (
          <div key={s} className="flex items-center gap-3 text-xs"><span className="w-2">{s}</span><Star size={11} className="fill-gold text-gold" /><div className="flex-1 h-1.5 rounded-full bg-cream overflow-hidden"><div className="h-full bg-gold rounded-full" style={{ width: `${p}%` }} /></div><span className="w-8 text-right text-stone-400">{p}%</span></div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 text-center border-t hairline mt-6 pt-5">
        {[["98%", t("rebook", "复购率")], ["12′", t("avg. reply", "平均回复")], ["0", t("hidden fees", "隐形费用")]].map(([v, l]) => <div key={l}><div className="num text-2xl">{v}</div><div className="text-[10px] tracking-wider uppercase text-stone-400">{l}</div></div>)}
      </div>
    </div>
  );
}

export function Testimonials() {
  const { t } = useLang();
  const q = [
    ["Sarah W.", "Dubai Marina", t("Layla's hair botox changed my life. Booked at home on a Friday and she arrived exactly on time — I could track her every step.", "Layla 的头发肉毒素护理太棒了！周五在家预约，她准时到达，每一步都能实时追踪。"), px(3993302, 200), t("Hair Botox · at home", "头发肉毒素 · 上门")],
    ["Aisha F.", "Emirates Hills", t("The Bridal Glow Package was flawless. Henna, makeup and hair for my whole family at our villa.", "新娘焕彩套餐完美无瑕，全家人在别墅里完成了海娜、化妆与发型。"), px(7818310, 200), t("Bridal Glow Package", "新娘焕彩套餐")],
    ["Mei L.", "Business Bay", t("Finally a Russian manicure that lasts a full four weeks. The reminders and member card are so convenient.", "终于找到能持久四周的俄式美甲，提醒与会员卡非常方便。"), px(13690113, 200), t("Russian Manicure · salon", "俄式美甲 · 到店")],
  ];
  const [i, setI] = useState(0);
  useEffect(() => { const x = setInterval(() => setI((v) => (v + 1) % q.length), 6500); return () => clearInterval(x); }, [q.length]);
  return (
    <div className="card p-8 sm:p-10 flex flex-col">
      <Quote className="text-gold" size={30} strokeWidth={1.4} />
      <p key={i} className="font-display italic text-2xl sm:text-[32px] leading-snug mt-5 flex-1 expand text-balance">“{q[i][2]}”</p>
      <div className="flex flex-wrap items-center justify-between gap-4 mt-8 pt-6 border-t hairline">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={q[i][3]} alt="" className="h-11 w-11 rounded-full object-cover" />
          <div><div className="font-medium notranslate" translate="no">{q[i][0]}</div><div className="text-xs text-stone-400">{q[i][1]} · {q[i][4]}</div></div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setI((i - 1 + q.length) % q.length)} aria-label="Previous" className="h-9 w-9 rounded-full border border-gold/30 grid place-items-center hover:bg-ink hover:text-white transition"><ChevronLeft size={15} /></button>
          <span className="num text-sm w-12 text-center">{i + 1} / {q.length}</span>
          <button onClick={() => setI((i + 1) % q.length)} aria-label="Next" className="h-9 w-9 rounded-full border border-gold/30 grid place-items-center hover:bg-ink hover:text-white transition"><ChevronRight size={15} /></button>
        </div>
      </div>
    </div>
  );
}

export function BrandsRow() {
  const { t } = useLang();
  return (
    <div className="mt-12 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-stone-400">
      <span className="text-[10px] tracking-[.3em] uppercase flex items-center gap-2"><Sparkles size={12} className="text-gold" />{t("Professional brands we use", "我们使用的专业品牌")}</span>
      {["Kérastase", "Olaplex", "Moroccanoil", "K18", "OPI", "HydraFacial", "Dior Beauty", "Charlotte Tilbury"].map((p) => <span key={p} className="font-display text-xl tracking-wide notranslate" translate="no">{p}</span>)}
    </div>
  );
}

/* ---------- FAQ accordion ---------- */
export function Faq() {
  const { t } = useLang();
  const [o, setO] = useState<number | null>(0);
  const items = [
    [t("How does home service work?", "上门服务如何进行？"), t("Choose 'At home', pick your treatments, artist and time. You'll get notifications when your artist departs, arrives and starts. Home visits are free on orders of AED 300 or more (AED 50 below that).", "选择“上门”，挑选项目、美容师与时间。美容师出发、到达与开始服务时您都会收到通知。订单满 AED 300 免上门费（不满收取 AED 50）。")],
    [t("Are all artists female?", "美容师都是女性吗？"), t("Yes. Every Lumière artist is a certified, background-checked female professional.", "是的，所有美容师均为经过认证与背景审核的女性专业人士。")],
    [t("Keratin or hair botox — which is right for me?", "角蛋白还是头发肉毒素，哪个适合我？"), t("Keratin smooths and straightens frizz for up to 5 months. Hair botox repairs and adds shine without changing your curl pattern. Our stylists will advise at consultation.", "角蛋白可抚平毛躁、拉直效果长达5个月；头发肉毒素修复受损、增加光泽且不改变卷度。发型师会在咨询时为您建议。")],
    [t("Which payment methods do you accept?", "支持哪些支付方式？"), t("Visa, Mastercard, Apple Pay, cash to your artist, pay at salon, or your Lumière member card. Prices are in AED + 5% VAT.", "Visa、万事达、Apple Pay、现金付给美容师、到店支付或 Lumière 会员卡。价格为 AED，另加 5% 增值税。")],
    [t("Can I cancel or reschedule?", "可以取消或改期吗？"), t("Free cancellation until your artist is on the way — directly from your Member Centre.", "在美容师出发前可在会员中心免费取消。")],
  ];
  return (
    <div className="divide-y divide-gold/20 border-y border-gold/20">
      {items.map(([q, a], i) => (
        <div key={i}>
          <button onClick={() => setO(o === i ? null : i)} className="w-full flex items-center justify-between gap-4 py-5 text-left">
            <span className="font-display text-xl sm:text-2xl">{q}</span>
            <span className={`h-9 w-9 rounded-full grid place-items-center shrink-0 transition ${o === i ? "bg-ink text-white" : "border border-gold/30"}`}>{o === i ? <Minus size={15} /> : <Plus size={15} />}</span>
          </button>
          {o === i && <p className="pb-6 text-stone-600 font-light leading-relaxed max-w-2xl expand">{a}</p>}
        </div>
      ))}
    </div>
  );
}

/* ---------- Tier card (membership page) ---------- */
export function TierCard({ n, pts, perks, dark }: { n: string; pts: string; perks: string[]; dark?: boolean }) {
  const grad: Record<string, string> = { Silver: "from-stone-200 to-stone-400", Gold: "from-gold-light to-gold", Platinum: "from-slate-300 to-slate-500", Black: "from-stone-700 to-ink" };
  return (
    <div className={`rounded-3xl p-6 card-hover ${dark ? "bg-ink text-white" : "card"}`}>
      <div className={`h-36 rounded-2xl bg-gradient-to-br ${grad[n]} p-5 flex flex-col justify-between text-white shadow-lg`}>
        <div className="flex justify-between"><span className="font-display text-lg tracking-[.2em] notranslate" translate="no">LUMIÈRE</span>{n === "Black" ? <Crown size={18} /> : <Gem size={18} />}</div>
        <div><div className="text-[9px] tracking-[.3em] opacity-80">PRIVÉ MEMBER</div><div className="font-display text-3xl">{n}</div></div>
      </div>
      <div className="mt-5 text-[11px] tracking-widest uppercase text-gold">{pts}</div>
      <ul className="mt-3 space-y-2 text-sm">{perks.map((p) => <li key={p} className="flex gap-2"><Sparkles size={13} className="text-gold shrink-0 mt-0.5" />{p}</li>)}</ul>
    </div>
  );
}
