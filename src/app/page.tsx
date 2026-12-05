import Link from "@/components/L";
import { and, asc, eq, inArray, notInArray, sql, desc } from "drizzle-orm";
import { ArrowRight, Store, Home, Sparkles } from "lucide-react";
import { db } from "@/db";
import { banners, services, users, partners, bookings, bookingItems } from "@/db/schema";
import { getT } from "@/lib/lang";
import { getUser } from "@/lib/auth";
import { AREAS, aed, px } from "@/lib/utils";
import HeroCarousel from "@/components/HeroCarousel";
import { SectionHead, CategoryRail, WelcomeBack, ModeCard, MiniTile, Slider, Faq, BrandsRow } from "@/components/home";
import { ArtistRail, ServiceRail, GalleryRail, AvatarRail } from "@/components/Rails";

export const dynamic = "force-dynamic";

function nextSlot() {
  const d = new Date(Date.now() + 4 * 3600000 + 90 * 60000);
  let h = d.getUTCHours();
  let m = d.getUTCMinutes() <= 30 ? 30 : 0;
  if (m === 0) h += 1;
  if (h < 8) { h = 8; m = 0; }
  if (h >= 23) return { time: "08:00", today: false };
  return { time: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`, today: true };
}

export default async function HomePage() {
  const { t, lang } = await getT();
  const u = await getUser();
  const [bs, svcs, staff, onDutyRow, [{ onDuty }], [{ salons }]] = await Promise.all([
    db.select().from(banners).where(eq(banners.active, true)).orderBy(asc(banners.sort)),
    db.select({ id: services.id, category: services.category, nameEn: services.nameEn, nameZh: services.nameZh, price: services.price, duration: services.duration, image: services.image, home: services.home, popular: services.popular })
      .from(services).where(eq(services.active, true)).orderBy(asc(services.sort)),
    db.select({ id: users.id, name: users.name, avatar: users.avatar, title: users.title, rating: users.rating, partnerId: users.partnerId, skills: users.skills, onDuty: users.onDuty, photos: users.photos, showOnHome: users.showOnHome })
      .from(users).where(and(inArray(users.role, ["staff", "partner"]), eq(users.active, true), eq(users.showOnHome, true), sql`coalesce(${users.avatar}, '') <> '' OR ${users.photos} <> '[]'`, sql`${users.skills} <> ''`)).orderBy(sql`${users.onDuty} desc`, desc(users.rating)).limit(24),
    db.select({ id: users.id, name: users.name, avatar: users.avatar, title: users.title, partnerId: users.partnerId })
      .from(users).where(and(inArray(users.role, ["staff", "partner"]), eq(users.active, true), eq(users.onDuty, true), sql`coalesce(${users.avatar}, '') <> ''`)).limit(10),
    db.select({ onDuty: sql<number>`count(*)::int` }).from(users).where(and(inArray(users.role, ["staff", "partner"]), eq(users.onDuty, true), eq(users.active, true))),
    db.select({ salons: sql<number>`count(*)::int` }).from(partners).where(eq(partners.status, "approved")),
  ]);

  const stats: Record<string, { n: number; min: number }> = {};
  for (const s of svcs) {
    const x = stats[s.category] || { n: 0, min: Infinity };
    x.n++; x.min = Math.min(x.min, s.price);
    stats[s.category] = x;
  }

  let next: { date: string; time: string; today: boolean; status: string; services: string; staff: string; staffAvatar: string } | null = null;
  if (u?.role === "customer") {
    const [b] = await db.select().from(bookings).where(and(eq(bookings.customerId, u.id), notInArray(bookings.status, ["completed", "cancelled"]))).orderBy(asc(bookings.date), asc(bookings.time)).limit(1);
    if (b) {
      const items = await db.select({ name: bookingItems.name, nameZh: bookingItems.nameZh }).from(bookingItems).where(eq(bookingItems.bookingId, b.id));
      const [st] = b.staffId ? await db.select({ name: users.name, avatar: users.avatar }).from(users).where(eq(users.id, b.staffId)) : [];
      next = { date: b.date, time: b.time, today: b.date === new Date(Date.now() + 4 * 3600000).toISOString().slice(0, 10), status: b.status, services: items.map((i) => (lang === "zh" && i.nameZh ? i.nameZh : i.name)).join(" + "), staff: st?.name || "", staffAvatar: st?.avatar || "" };
    }
  }
  const slot = nextSlot();
  const firstPhoto = (u2: { avatar: string; photos: string }) => {
    try { const a = JSON.parse(u2.photos || "[]"); if (Array.isArray(a) && a.length) return String(a[0]); } catch {}
    return u2.avatar || "";
  };
  const staffCards = staff.map((s) => ({ ...s, avatar: firstPhoto(s) })).filter((s) => s.avatar);
  const popular = svcs.filter((s) => s.popular);
  const gallery = svcs.slice(0, 14);

  return (
    <div>
      <HeroCarousel banners={bs} onDuty={onDuty} />

      {/* categories + on duty avatars */}
      <section className="bg-ivory border-b hairline">
        <div className="mx-auto max-w-7xl px-5 pt-8 pb-8 space-y-7">
          {u && <div><WelcomeBack name={u.name} avatar={u.avatar} booking={next} /></div>}
          {onDutyRow.length > 0 && <AvatarRail people={onDutyRow} label={t(`On duty now (${onDutyRow.length})`, `当前在岗 (${onDutyRow.length})`)} />}
          <div className="flex items-center justify-between">
            <div className="eyebrow">{t("Browse by category", "按分类浏览")}</div>
            <Link href="/services" className="group text-[11px] tracking-[.22em] uppercase text-gold-dark flex items-center gap-1.5">{t("Full menu", "完整菜单")}<ArrowRight size={13} className="transition group-hover:translate-x-1" /></Link>
          </div>
          <CategoryRail stats={stats} />
        </div>
      </section>

      {/* 01 experiences */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5">
          <SectionHead n="01" eyebrow={t("Two ways to glow", "两种方式，尽享美丽")} title={t("In our salons, or in your home", "在沙龙，或在您家中")} link="/salons" linkLabel={t("Salons & artists", "门店与美容师")} />
          <div className="grid lg:grid-cols-2 gap-6">
            <ModeCard
              img="/images/hero-dubai.jpg" icon={<Store size={12} />} kicker={t("In salon", "到店")}
              title={t("Private suites above the Boulevard", "林荫大道上的私享套房")}
              desc={t("Our flagship and hand-picked partner salons — hammam, colour bar, nail lounge and VIP suites with Burj Khalifa views.", "旗舰店与精选合作沙龙 —— 摩洛哥浴、染发吧、美甲休息区与可眺望哈利法塔的 VIP 套房。")}
              stats={[[String(salons), t("salons", "家门店")], [String(onDuty), t("on duty now", "位在岗")], ["9–23", t("open daily", "每日营业")]]}
              points={[t("Complimentary valet & Arabic coffee", "免费代客泊车与阿拉伯咖啡"), t("Female-only floors & private suites", "女性专属楼层与私享套房"), t("Walk-ins welcome for blow-dry & nails", "吹发与美甲欢迎直接到店")]}
              href="/book?type=store" cta={t("Book in salon", "预约到店")}
            />
            <ModeCard
              img="/images/home-service.jpg" icon={<Home size={12} />} kicker={t("At home", "上门")}
              title={t("The salon comes to you", "沙龙级服务送到家")}
              desc={t("Certified female artists arrive with sterilised kits and professional lighting — villas, apartments and hotel suites.", "认证女性美容师携带消毒工具与专业灯光上门 —— 别墅、公寓与酒店套房均可。")}
              stats={[[`${AREAS.length}+`, t("communities", "个社区")], [slot.time, slot.today ? t("next slot today", "今日最早") : t("first slot tmrw", "明日最早")], ["0", t("fee over AED 300", "满300免上门费")]]}
              points={[t("Live tracking: departed → arrived → done", "实时追踪：出发 → 到达 → 完成"), t("Card, Apple Pay, cash or member card", "银行卡、Apple Pay、现金或会员卡"), t("Same-day slots 8:00 – midnight", "当天可约 8:00 – 24:00")]}
              href="/book?type=home" cta={t("Book a home visit", "预约上门")}
            />
          </div>
          <div className="grid md:grid-cols-3 gap-4 mt-6">
            <MiniTile img={px(37710473, 240)} title={t("Bridal Atelier", "新娘造型工作室")} sub={t("Makeup, hair & henna · from AED 1,200", "妆发与海娜 · AED 1,200 起")} href="/services?cat=packages" />
            <MiniTile img={px(5888099, 240)} title={t("Moroccan Bath", "摩洛哥浴")} sub={t("Hammam rituals · from AED 100", "传统浴疗 · AED 100 起")} href="/services?cat=spa" />
            <MiniTile img={px(3997390, 240)} title={t("Gift a value card", "赠送储值卡")} sub={t("Up to +15% bonus credit", "最高赠送 15% 余额")} href="/membership#cards" />
          </div>
        </div>
      </section>

      {/* 02 staff photos — horizontal scroll */}
      <section className="py-16 sm:py-20 bg-cream/50">
        <div className="mx-auto max-w-7xl px-5">
          <ArtistRail artists={staffCards} eyebrow={t("Meet the artists", "认识我们的美容师")} title={t("Hands you can trust", "值得信赖的双手")} />
        </div>
      </section>

      {/* 03 trending treatments — horizontal scroll */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5">
          <ServiceRail services={popular} eyebrow={t("Trending this week", "本周热门")} title={t("What Dubai is booking", "迪拜正在预约的项目")} link="/services" linkLabel={t("Full menu", "完整菜单")} />
        </div>
      </section>

      {/* 04 membership */}
      <section className="relative bg-ink text-white py-16 sm:py-24 overflow-hidden">
        <div className="absolute -top-40 -right-32 h-[460px] w-[460px] rounded-full bg-gold/25 blur-[130px]" />
        <div className="absolute -bottom-48 -left-32 h-[420px] w-[420px] rounded-full bg-rose/20 blur-[130px]" />
        <div className="relative mx-auto max-w-7xl px-5">
          <MembershipBandLite lang={lang} />
        </div>
      </section>

      {/* 05 all treatments gallery — horizontal scroll */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5">
          <GalleryRail
            eyebrow={t("Every treatment, photographed", "全部项目实拍")} title={t("Browse the full menu", "浏览完整项目")}
            items={gallery.map((s) => ({ src: s.image, title: lang === "zh" ? s.nameZh : s.nameEn, sub: `${aed(s.price)} · ${s.duration} ${t("min", "分钟")}`, href: `/book?service=${s.id}` }))}
          />
        </div>
      </section>

      {/* 06 reviews */}
      <section className="py-16 sm:py-20 bg-cream/50">
        <div className="mx-auto max-w-7xl px-5">
          <SectionHead n="06" eyebrow={t("Kind words", "客户评价")} title={t("Loved by Dubai's most discerning", "深受迪拜挑剔客户喜爱")} />
          <ReviewsLite lang={lang} />
          <BrandsRow />
        </div>
      </section>

      {/* 07 faq + partner */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 grid lg:grid-cols-[1.45fr_1fr] gap-12 items-start">
          <div>
            <SectionHead n="07" eyebrow={t("Good to know", "常见问题")} title={t("Questions, answered", "为您解答")} />
            <Faq />
          </div>
          <div className="relative rounded-[2rem] overflow-hidden min-h-[440px] lg:mt-28">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={px(7195809, 900)} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/40 to-transparent" />
            <div className="absolute bottom-0 p-8 text-white">
              <div className="text-[10px] tracking-[.3em] uppercase text-gold-light">{t("Lumière partners", "Lumière 合作伙伴")}</div>
              <div className="font-display text-3xl mt-2 text-balance">{t("Own a salon or work freelance?", "拥有沙龙或是独立美容师？")}</div>
              <p className="text-white/70 text-sm mt-2">{t("Get bookings, manage your team, commission and stock — all in one dashboard.", "接单、团队、佣金与库存，一个后台全部搞定。")}</p>
              <Link href="/join" className="btn btn-gold btn-sm mt-5">{t("Become a partner", "申请合作")} <ArrowRight size={13} /></Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* kept light for the homepage: membership band without the card fan */
function MembershipBandLite({ lang }: { lang: string }) {
  const t = (en: string, zh: string) => (lang === "zh" ? zh : en);
  return (
    <div className="grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
      <div>
        <div className="flex items-center gap-3 text-[11px] tracking-[.3em] uppercase text-gold-light"><span className="h-px w-8 bg-gold-light/60" />Lumière Privé</div>
        <h2 className="section-title mt-4 text-balance">{t("Membership that rewards beauty", "让美丽更有回报")}</h2>
        <p className="text-white/65 mt-4 font-light leading-relaxed">{t("Earn a point for every dirham, rise through four tiers automatically and unlock up to 15% off, priority booking and birthday gifts.", "每消费 1 迪拉姆积 1 分，四个等级自动升级，最高享 85 折、优先预约与生日礼。")}</p>
        <div className="flex flex-wrap gap-3 mt-8">
          <Link href="/login?mode=register" className="btn btn-gold">{t("Join free · get AED 20", "免费加入 · 领 AED 20")}</Link>
          <Link href="/membership" className="btn btn-outline text-white hover:!bg-white hover:!text-ink">{t("Compare tiers", "查看等级权益")}</Link>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[["1 pt", t("per AED", "每 AED")], ["4", t("tiers", "个等级")], ["+15%", t("bonus credit", "储值赠送")]].map(([a, b]) => (
          <div key={b} className="glass-dark rounded-2xl p-5 text-center"><div className="num text-3xl">{a}</div><div className="text-[10px] tracking-widest uppercase text-white/60 mt-1.5">{b}</div></div>
        ))}
      </div>
    </div>
  );
}

function ReviewsLite({ lang }: { lang: string }) {
  const t = (en: string, zh: string) => (lang === "zh" ? zh : en);
  return (
    <div className="grid md:grid-cols-3 gap-5">
      {[["Sarah W.", "Dubai Marina", t("Layla's hair botox changed my life. Booked at home and I could track her every step.", "Layla 的头发肉毒素护理太棒了，上门还能实时追踪。")],
        ["Aisha F.", "Emirates Hills", t("The Bridal Glow Package was flawless for my whole family.", "新娘焕彩套餐完美无瑕。")],
        ["Mei L.", "Business Bay", t("Finally a Russian manicure that lasts four weeks.", "终于找到能持久四周的俄式美甲。")]].map(([n, a, q]) => (
        <div key={n} className="card p-7">
          <div className="flex text-gold">{Array.from({ length: 5 }).map((_, k) => <Sparkles key={k} size={13} className="fill-gold" />)}</div>
          <p className="font-display italic text-2xl leading-snug mt-4">“{q}”</p>
          <div className="mt-5 text-sm font-medium notranslate" translate="no">{n}</div><div className="text-xs text-stone-400">{a}</div>
        </div>
      ))}
    </div>
  );
}

