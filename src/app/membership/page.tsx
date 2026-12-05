import Link from "@/components/L";
import { ArrowRight, Wallet, Ticket, Gift, Crown } from "lucide-react";
import { getT } from "@/lib/lang";
import { px } from "@/lib/utils";
import { TierCard, Faq } from "@/components/home";

export const dynamic = "force-dynamic";

export default async function MembershipPage() {
  const { t } = await getT();
  const tiers = [
    { n: "Silver", pts: t("Join free", "免费加入"), perks: [t("AED 20 welcome coupon", "迎新 AED 20 券"), t("Birthday gift", "生日礼"), t("Member-only offers", "会员专享优惠")] },
    { n: "Gold", pts: t("500 points", "500 积分"), perks: [t("5% off all services", "全场 95 折"), t("Free home-visit fee", "免上门费"), t("Priority booking", "优先预约")] },
    { n: "Platinum", pts: t("1,500 points", "1,500 积分"), perks: [t("10% off all services", "全场 9 折"), t("Free Olaplex add-on", "免费 Olaplex 加护"), t("Dedicated concierge", "专属管家")] },
    { n: "Black", pts: t("4,000 points", "4,000 积分"), perks: [t("15% off + VIP suite", "85 折 + VIP 套房"), t("Bridal & event priority", "新娘与活动优先"), t("Quarterly pamper gift", "季度宠爱礼")] },
  ];
  return (
    <div>
      <section className="relative h-[56vh] min-h-[420px] flex items-end overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={px(37229301, 1920)} alt="" className="absolute inset-0 h-full w-full object-cover kenburns" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/40 to-ink/30" />
        <div className="relative mx-auto max-w-7xl w-full px-5 pb-14 text-white">
          <div className="eyebrow text-gold-light flex items-center gap-2"><Crown size={13} />Lumière Privé</div>
          <h1 className="font-display text-5xl sm:text-7xl mt-3 text-balance">{t("Membership that rewards beauty", "让美丽更有回报")}</h1>
          <p className="text-white/70 mt-4 max-w-xl">{t("Earn 1 point for every AED. Tiers upgrade automatically — no fees, no forms.", "每消费 1 AED 积 1 分，自动升级，无需任何费用。")}</p>
        </div>
      </section>

      <nav className="sticky top-[72px] z-30 bg-ivory/95 backdrop-blur border-b hairline">
        <div className="mx-auto max-w-7xl px-5 flex gap-6 overflow-x-auto no-scrollbar text-xs tracking-[.2em] uppercase">
          {[["tiers", t("Tiers", "会员等级")], ["cards", t("Value cards", "储值卡")], ["offers", t("Offers", "优惠")], ["faq", t("FAQ", "常见问题")]].map(([id, l]) => <a key={id} href={`#${id}`} className="py-4 whitespace-nowrap hover:text-gold-dark">{l}</a>)}
        </div>
      </nav>

      <section id="tiers" className="py-20 scroll-mt-32">
        <div className="mx-auto max-w-7xl px-5">
          <div className="eyebrow">{t("Four tiers", "四个等级")}</div><h2 className="section-title mt-3 mb-10">{t("Rise with every visit", "每次到访，步步升级")}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">{tiers.map((x, i) => <TierCard key={x.n} {...x} dark={i === 3} />)}</div>
        </div>
      </section>

      <section id="cards" className="py-20 bg-cream/50 scroll-mt-32">
        <div className="mx-auto max-w-7xl px-5 grid lg:grid-cols-[1fr_1.3fr] gap-12 items-center">
          <div>
            <div className="eyebrow">{t("Value & package cards", "储值卡与次卡")}</div>
            <h2 className="section-title mt-3">{t("Prepay, and we add more", "预存更多，赠送更多")}</h2>
            <p className="text-stone-600 mt-5 font-light leading-relaxed">{t("Purchase at any Lumière salon or via our concierge on WhatsApp. Cards are linked to your account and can be used online at checkout or redeemed in salon.", "可在任一门店或通过 WhatsApp 管家购买。卡片绑定您的账户，可在线结算时使用或到店核销。")}</p>
            <Link href="/account?tab=wallet" className="btn btn-dark mt-8">{t("My wallet", "我的卡券")} <ArrowRight size={13} /></Link>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[[t("Pay AED 500", "充 AED 500"), t("Get AED 550", "得 AED 550"), "from-gold to-gold-dark"], [t("Pay AED 1,000", "充 AED 1,000"), t("Get AED 1,150", "得 AED 1,150"), "from-cocoa to-ink"], [t("10 × Gel Mani-Pedi", "10 次凝胶手足"), t("AED 1,250 · save 250", "AED 1,250 · 省 250"), "from-rose to-cocoa"], [t("6 × Blow Dry", "6 次吹造型"), t("AED 250 · save 50", "AED 250 · 省 50"), "from-stone-500 to-stone-800"]].map(([a, b, g]) => (
              <div key={a} className={`rounded-3xl p-6 text-white bg-gradient-to-br ${g} shadow-xl card-hover aspect-[1.6/1] flex flex-col justify-between`}>
                <div className="flex justify-between"><span className="font-display tracking-[.2em] notranslate" translate="no">LUMIÈRE</span><Wallet size={18} /></div>
                <div><div className="font-display text-2xl">{a}</div><div className="text-sm opacity-80">{b}</div></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="offers" className="py-20 scroll-mt-32">
        <div className="mx-auto max-w-7xl px-5">
          <div className="eyebrow">{t("Exclusive offers", "专属优惠")}</div><h2 className="section-title mt-3 mb-10">{t("This month at Lumière", "本月精选")}</h2>
          <div className="grid md:grid-cols-3 gap-5">
            {[["WELCOME15", t("15% off your first booking", "首单 85 折"), t("Min. spend AED 100", "满 AED 100 可用"), Ticket], ["HOME30", t("AED 30 off home services", "上门立减 AED 30"), t("Orders over AED 250", "满 AED 250 可用"), Gift], ["BRIDAL", t("Bridal trial on us", "免费新娘试妆"), t("With Bridal Glow Package", "预订新娘焕彩套餐"), Crown]].map(([c, a, b, I]) => {
              const Ico = I as typeof Ticket;
              return (
                <div key={c as string} className="relative card p-8 card-hover overflow-hidden">
                  <div className="absolute -left-3 top-1/2 h-6 w-6 rounded-full bg-ivory border hairline" /><div className="absolute -right-3 top-1/2 h-6 w-6 rounded-full bg-ivory border hairline" />
                  <Ico className="text-gold" size={24} strokeWidth={1.4} />
                  <div className="font-display text-3xl mt-4">{a as string}</div><div className="text-stone-500 text-sm mt-1">{b as string}</div>
                  <div className="mt-6 border-t border-dashed border-gold/40 pt-5 flex items-center justify-between"><span className="font-mono tracking-[.3em] text-gold-dark">{c as string}</span><Link href="/book" className="btn btn-gold btn-sm">{t("Use", "使用")}</Link></div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="faq" className="py-20 bg-cream/50 scroll-mt-32">
        <div className="mx-auto max-w-4xl px-5"><h2 className="section-title mb-8">{t("Questions, answered", "为您解答")}</h2><Faq /></div>
      </section>
    </div>
  );
}
