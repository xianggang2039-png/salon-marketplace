"use client";
import { useState } from "react";
import Link from "@/components/L";
import { useRouter } from "next/navigation";
import { Crown, CalendarDays, Wallet, Ticket, MessageSquare, User, Star, Home, Store, Car, MapPin, Sparkles, CheckCircle2, Clock, RotateCcw, X, Hourglass, CalendarCheck, ChevronRight, LogOut, MessageCircle, LayoutDashboard, Settings2, KeyRound, Gift } from "lucide-react";
import { useLang } from "@/components/LangProvider";
import DashShell from "@/components/DashShell";
import Chat from "@/components/Chat";
import { Avatar, Empty, ImageUpload, Modal, StatusBadge, WaButton } from "@/components/ui";
import { ask, toast } from "@/components/dialog";
import { AREAS, ROLE_HOME, aed, fmtDate, post, wa } from "@/lib/utils";
import PhoneInput from "@/components/PhoneInput";
import type { PublicUser } from "@/lib/auth";

type Item = { id: number; name: string; nameZh: string; price: number; duration: number; status: string };
type Bk = { id: number; code: string; type: string; status: string; date: string; time: string; address: string; area: string; total: number; paid: boolean; paymentMethod: string; rating: number | null; review: string; departedAt: Date | null; arrivedAt: Date | null; startedAt: Date | null; completedAt: Date | null; items: Item[]; partner: { id: number; name: string; phone: string } | null; staff: { id: number; name: string; avatar: string; phone: string; title: string } | null; serviceIdList?: number[] };
type Card = { id: number; code: string; name: string; type: string; balance: number; sessions: number; expiresAt: string; status: string; tx: { id: number; type: string; amount: number; sessions: number; note: string; createdAt: Date }[] };
type Cp = { id: number; code: string; title: string; type: string; value: number; minSpend: number; expiresAt: string; status: string; userId: number | null };

const TIERS = [["Silver", 0], ["Gold", 500], ["Platinum", 1500], ["Black", 4000]] as const;

export function Timeline({ b }: { b: Bk }) {
  const { t } = useLang();
  const steps = b.type === "home"
    ? [["assigned", Sparkles, t("Assigned", "已派单")], ["on_the_way", Car, t("On the way", "已出发")], ["arrived", MapPin, t("Arrived", "已到达")], ["in_progress", Clock, t("In service", "服务中")], ["completed", CheckCircle2, t("Done", "完成")]]
    : [["confirmed", Sparkles, t("Confirmed", "已确认")], ["in_progress", Clock, t("In service", "服务中")], ["completed", CheckCircle2, t("Done", "完成")]];
  const order = ["pending", "confirmed", "assigned", "on_the_way", "arrived", "in_progress", "completed"];
  const cur = order.indexOf(b.status);
  return (
    <div className="flex items-center gap-1 mt-4">
      {steps.map(([k, I, l], i) => {
        const on = cur >= order.indexOf(k as string);
        const Ico = I as typeof Car;
        return (
          <div key={k as string} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <span className={`h-8 w-8 rounded-full grid place-items-center ${on ? "bg-gold text-white" : "bg-cream text-stone-400"} ${b.status === k ? "pulse-ring" : ""}`}><Ico size={14} /></span>
              <span className={`text-[11px] mt-1 whitespace-nowrap ${on ? "text-ink" : "text-stone-400"}`}>{l as string}</span>
            </div>
            {i < steps.length - 1 && <div className={`h-0.5 flex-1 mx-1 mb-4 ${cur > order.indexOf(k as string) ? "bg-gold" : "bg-cream"}`} />}
          </div>
        );
      })}
    </div>
  );
}

export default function AccountClient({ tab, user, bookings, cards, coupons }: { tab: string; user: PublicUser; bookings: Bk[]; cards: Card[]; coupons: Cp[] }) {
  const { t, lang, signOut } = useLang();
  const router = useRouter();
  const logout = signOut;
  const [rate, setRate] = useState<Bk | null>(null);
  const [stars, setStars] = useState(5);
  const [review, setReview] = useState("");
  const [p, setP] = useState({ name: user.name, phone: user.phone, address: user.address, area: user.area, birthday: user.birthday, avatar: user.avatar });
  const [pw, setPw] = useState({ old: "", password: "" });
  const [msg, setMsg] = useState("");

  const upcoming = bookings.filter((b) => !["completed", "cancelled"].includes(b.status));
  const past = bookings.filter((b) => ["completed", "cancelled"].includes(b.status));
  const nextTier = TIERS.find(([, pts]) => pts > user.points);
  const curTierPts = [...TIERS].reverse().find(([, pts]) => pts <= user.points)?.[1] || 0;
  const pct = nextTier ? Math.min(100, ((user.points - curTierPts) / (nextTier[1] - curTierPts)) * 100) : 100;
  const act = async (body: Record<string, unknown>, okMsg?: string) => { const r = await post("/api/account", body); if (!r.ok) toast(r.error, "err"); else toast(okMsg || t("Done ✓", "操作成功 ✓"), "ok"); router.refresh(); return r; };
  const nm = (i: Item) => (lang === "zh" && i.nameZh ? i.nameZh : i.name);

  const BookingCard = ({ b }: { b: Bk }) => (
    <div className="card p-5">
      <div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs tracking-widest text-stone-400">{b.code}</span><StatusBadge s={b.status} />{b.type === "home" ? <span className="chip bg-ink text-white"><Home size={10} />{t("At home", "上门")}</span> : <span className="chip bg-cream"><Store size={10} />{t("Salon", "到店")}</span>}</div>
          <div className="font-display text-2xl mt-2">{b.items.map(nm).join(" + ")}</div>
          <div className="text-sm text-stone-500 mt-1">{b.date} · {b.time} · {b.type === "home" ? `${b.address}, ${b.area}` : b.partner?.name}</div>
        </div>
        <div className="flex items-baseline justify-between gap-3 mt-3"><div className="num text-2xl">{aed(b.total)}</div><div className={`chip ${b.paid ? "bg-emerald-50 text-emerald-700" : "bg-cream text-stone-600"}`}>{b.paid ? t("Paid", "已支付") : b.paymentMethod === "cash" ? t("Cash on service", "服务时付现金") : t("Pay at salon", "到店支付")}</div></div>
      </div>
      {b.status !== "cancelled" && b.status !== "pending" && <Timeline b={b} />}
      <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-gold/10">
        <div className="flex items-center gap-2">
          {b.staff ? <><Avatar src={b.staff.avatar} name={b.staff.name} size={34} /><div><div className="text-sm">{b.staff.name}</div><div className="text-[11px] text-gold uppercase tracking-wider">{b.staff.title}</div></div></> : <span className="text-xs text-stone-400">{t("Artist to be assigned", "待分配美容师")}</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          {b.staff && !["completed", "cancelled"].includes(b.status) && <WaButton phone={b.staff.phone} small text={`Hi ${b.staff.name}, about booking ${b.code}`} />}
          {["pending", "confirmed", "assigned"].includes(b.status) && <button data-testid="cancel-booking" onClick={() => ask(t("Cancel this booking?", "确定取消此预约？"), true).then((ok) => { if (ok) act({ action: "cancel", id: b.id }, t("Booking cancelled", "预约已取消")); })} className="btn btn-outline btn-sm"><X size={12} />{t("Cancel", "取消")}</button>}
          {b.status === "completed" && !b.rating && <button onClick={() => { setRate(b); setStars(5); setReview(""); }} className="btn btn-gold btn-sm"><Star size={12} />{t("Rate", "评价")}</button>}
          {b.status === "completed" && b.rating && <span className="flex text-gold">{Array.from({ length: b.rating }).map((_, i) => <Star key={i} size={13} className="fill-gold" />)}</span>}
          {["completed", "cancelled"].includes(b.status) && <Link href="/book" className="btn btn-dark btn-sm"><RotateCcw size={12} />{t("Rebook", "再次预约")}</Link>}
        </div>
      </div>
    </div>
  );

  const nav = [
    { k: "overview", en: "Member centre", zh: "会员中心", icon: "Star" as const },
    { k: "bookings", en: "My bookings", zh: "我的预约", icon: "CalendarDays" as const, badge: upcoming.length },
    { k: "wallet", en: "Cards & coupons", zh: "卡券钱包", icon: "Wallet" as const },
    { k: "messages", en: "Messages", zh: "消息", icon: "MessageSquare" as const },
    { k: "profile", en: "Profile", zh: "个人资料", icon: "User" as const },
  ];
  const titles: Record<string, string> = { overview: t(`Hello, ${user.name.split(" ")[0]}`, `您好，${user.name}`), bookings: t("My bookings", "我的预约"), wallet: t("Cards & coupons", "卡券钱包"), messages: t("Messages", "消息"), profile: t("Profile", "个人资料") };

  return (
    <DashShell base="/account" nav={nav} tab={tab} title={titles[tab] || ""} user={{ name: user.name, avatar: user.avatar, sub: `${user.tier} ${t("member", "会员")}` }}>
      {tab === "overview" && (() => {
        const cnt = (f: (b: Bk) => boolean) => bookings.filter(f).length;
        const status: [typeof Car, number, string][] = [
          [Hourglass, cnt((b) => b.status === "pending"), t("Awaiting", "待确认")],
          [CalendarCheck, cnt((b) => ["confirmed", "assigned"].includes(b.status)), t("Upcoming", "待服务")],
          [Car, cnt((b) => ["on_the_way", "arrived", "in_progress"].includes(b.status)), t("In service", "服务中")],
          [CheckCircle2, 0, t("Completed", "已完成")],
          [Star, cnt((b) => b.status === "completed" && !b.rating), t("To review", "待评价")],
        ];
        const balance = cards.filter((c) => c.status === "active" && c.type === "value").reduce((a, c) => a + c.balance, 0);
        const menu: { href: string; I: typeof Car; title: string; sub: string; ext?: boolean }[] = [
          { href: "/account?tab=wallet", I: Wallet, title: t("Cards & coupons", "卡券钱包"), sub: t(`${cards.length} card(s) · ${coupons.filter((c) => c.status === "active").length} coupon(s)`, `${cards.length} 张会员卡 · ${coupons.filter((c) => c.status === "active").length} 张优惠券`) },
          { href: "/account?tab=messages", I: MessageSquare, title: t("Messages", "消息中心"), sub: t("Chat with the platform or your artist", "联系平台或您的美容师") },
          { href: "/account?tab=profile", I: Settings2, title: t("Profile & address", "个人资料与地址"), sub: user.address || t("Add your default address", "添加默认地址") },
          { href: "/account?tab=profile", I: KeyRound, title: t("Change password", "修改密码"), sub: user.email },
          { href: "/membership", I: Gift, title: t("Membership benefits", "会员权益"), sub: t("Tiers, value cards and offers", "等级、储值卡与优惠") },
          { href: wa("+971501110001", `Hello Lumière, this is ${user.name}.`), I: MessageCircle, title: t("WhatsApp concierge", "WhatsApp 专属管家"), sub: "+971 50 111 0001", ext: true },
        ];
        return (
          <div className="grid lg:grid-cols-[400px_1fr] gap-5 lg:gap-6">
            <div className="space-y-5">
              <div className="rounded-3xl p-6 sm:p-7 text-white bg-gradient-to-br from-ink via-cocoa to-gold-dark shadow-2xl relative overflow-hidden">
                <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold/20 blur-2xl" />
                <div className="relative flex items-center gap-4">
                  <Avatar src={user.avatar} name={user.name} size={60} />
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-2xl leading-tight truncate notranslate" translate="no">{user.name}</div>
                    <div className="text-[11px] tracking-[.3em] text-gold-light mt-1 flex items-center gap-1.5"><Crown size={12} />PRIVÉ · {user.tier.toUpperCase()}</div>
                  </div>
                  <Link href="/account?tab=profile" aria-label="Profile" className="h-9 w-9 rounded-full bg-white/10 grid place-items-center hover:bg-white/20"><Settings2 size={16} /></Link>
                </div>
                <div className="relative flex justify-between items-end mt-7">
                  <div><div className="text-[11px] tracking-widest text-white/50">{t("POINTS", "积分")}</div><div className="num text-4xl text-gold-light">{user.points.toLocaleString()}</div></div>
                  <div className="text-right text-xs text-white/60">{t("Member since", "入会")} {new Date(user.createdAt).getFullYear()}</div>
                </div>
                <div className="relative mt-4 h-1.5 rounded-full bg-white/15"><div className="h-full rounded-full bg-gold-light" style={{ width: `${pct}%` }} /></div>
                <div className="relative text-[11px] text-white/60 mt-2">{nextTier ? t(`${nextTier[1] - user.points} points to ${nextTier[0]}`, `再积 ${nextTier[1] - user.points} 分升级 ${nextTier[0]}`) : t("Highest tier reached", "已达最高等级")}</div>
              </div>
              <div className="card grid grid-cols-3 divide-x divide-gold/15 text-center">
                {([[user.points.toLocaleString(), t("Points", "积分")], [aed(balance), t("Card balance", "卡内余额")], [String(coupons.filter((c) => c.status === "active").length), t("Coupons", "优惠券")]] as const).map(([v, l]) => (
                  <Link key={l} href="/account?tab=wallet" className="py-4 px-1 hover:bg-ivory first:rounded-l-[1.25rem] last:rounded-r-[1.25rem]"><div className="num text-lg sm:text-2xl leading-none truncate">{v}</div><div className="text-[11px] uppercase tracking-wider text-stone-500 mt-1.5">{l}</div></Link>
                ))}
              </div>
              <Link href="/book" className="btn btn-gold w-full">{t("Book a new treatment", "预约新项目")}</Link>
              {user.role !== "customer" && <Link href={ROLE_HOME[user.role]} className="btn btn-dark w-full"><LayoutDashboard size={14} />{user.role === "admin" ? t("Open admin console", "进入总后台") : user.role === "partner" ? t("Open partner back office", "进入加盟商后台") : t("Open staff workspace", "进入员工工作台")}</Link>}
            </div>
            <div className="space-y-5 min-w-0">
              <div className="card p-5">
                <div className="flex items-center justify-between"><div className="font-display text-2xl">{t("My bookings", "我的预约")}</div><Link href="/account?tab=bookings" className="text-[11px] tracking-[.2em] uppercase text-gold-dark flex items-center gap-1 py-2">{t("All", "全部")}<ChevronRight size={13} /></Link></div>
                <div className="grid grid-cols-5 gap-1 mt-4 text-center">
                  {status.map(([I, n, l]) => (
                    <Link key={l} href="/account?tab=bookings" className="relative rounded-xl py-3 hover:bg-cream">
                      <I size={22} className="mx-auto text-gold" strokeWidth={1.5} />
                      {n > 0 && <span className="absolute top-1.5 left-1/2 ml-2 text-[11px] rounded-full bg-rose text-white px-1 min-w-[16px]">{n}</span>}
                      <div className="text-[11px] mt-1.5 text-stone-600 leading-tight">{l}</div>
                    </Link>
                  ))}
                </div>
              </div>
              {upcoming.slice(0, 2).map((b) => <BookingCard key={b.id} b={b} />)}
              {!upcoming.length && <div className="card p-6 text-center"><div className="text-sm text-stone-500">{t("No upcoming bookings yet", "暂无待服务预约")}</div><Link href="/book" className="btn btn-outline btn-sm mt-3">{t("Book now", "立即预约")}</Link></div>}
              <div className="card divide-y divide-gold/10 overflow-hidden">
                {menu.map((m) => {
                  const inner = <><span className="h-9 w-9 rounded-full bg-gold/10 grid place-items-center text-gold-dark shrink-0"><m.I size={16} /></span><span className="flex-1 min-w-0"><span className="block text-sm font-medium">{m.title}</span><span className="block text-xs text-stone-500 truncate">{m.sub}</span></span><ChevronRight size={16} className="text-stone-300 shrink-0" /></>;
                  return m.ext ? <a key={m.title} href={m.href} target="_blank" rel="noreferrer" className="flex items-center gap-3 px-5 py-3.5 hover:bg-ivory">{inner}</a> : <Link key={m.title} href={m.href} className="flex items-center gap-3 px-5 py-3.5 hover:bg-ivory">{inner}</Link>;
                })}
                <button onClick={logout} className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-ivory text-left"><span className="h-9 w-9 rounded-full bg-stone-100 grid place-items-center text-stone-500 shrink-0"><LogOut size={16} /></span><span className="text-sm font-medium">{t("Sign out", "退出登录")}</span></button>
              </div>
            </div>
          </div>
        );
      })()}

      {tab === "bookings" && (
        <div className="space-y-8">
          <div className="space-y-4"><div className="eyebrow">{t("Upcoming", "即将到来")} ({upcoming.length})</div>{upcoming.map((b) => <BookingCard key={b.id} b={b} />)}{!upcoming.length && <div className="card"><Empty text={t("No upcoming bookings", "暂无")} /></div>}</div>
          <div className="space-y-4"><div className="eyebrow">{t("History", "历史记录")} ({past.length})</div>{past.map((b) => <BookingCard key={b.id} b={b} />)}</div>
        </div>
      )}

      {tab === "wallet" && (
        <div className="space-y-10">
          <div>
            <div className="eyebrow mb-4">{t("Membership cards", "会员卡")}</div>
            <div className="grid md:grid-cols-2 gap-6">
              {cards.map((c) => (
                <div key={c.id} className="card overflow-hidden">
                  <div className={`p-6 text-white bg-gradient-to-br ${c.type === "value" ? "from-gold to-gold-dark" : "from-cocoa to-ink"}`}>
                    <div className="flex justify-between text-[11px] tracking-[.3em]"><span>{c.code}</span><span>{c.status.toUpperCase()}</span></div>
                    <div className="font-display text-3xl mt-6">{c.name}</div>
                    <div className="flex justify-between items-end mt-3"><div className="font-display text-4xl">{c.type === "value" ? aed(c.balance) : `${c.sessions} ${t("sessions", "次")}`}</div><div className="text-xs opacity-70">{t("Valid till", "有效期至")} {c.expiresAt || "—"}</div></div>
                  </div>
                  <div className="p-4 max-h-48 overflow-auto">
                    {c.tx.map((x) => <div key={x.id} className="flex justify-between text-sm py-1.5 border-b border-stone-50"><span className="text-stone-500">{fmtDate(x.createdAt)} · {x.note || x.type}</span><span className={x.amount < 0 || x.sessions < 0 ? "text-rose" : "text-emerald-600"}>{x.amount ? aed(x.amount) : `${x.sessions > 0 ? "+" : ""}${x.sessions}`}</span></div>)}
                  </div>
                </div>
              ))}
              {!cards.length && <div className="card md:col-span-2"><Empty text={t("No membership cards yet — ask our concierge about value cards.", "暂无会员卡，可联系管家办理储值卡。")} /></div>}
            </div>
          </div>
          <div>
            <div className="eyebrow mb-4">{t("Coupons", "优惠券")}</div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {coupons.map((c) => (
                <div key={c.id} className={`relative rounded-2xl border-2 border-dashed p-5 ${c.status === "active" ? "border-gold bg-white" : "border-stone-200 bg-stone-50 opacity-60"}`}>
                  <div className="font-display text-3xl text-gold-dark">{c.type === "percent" ? `${c.value}% OFF` : `AED ${c.value}`}</div>
                  <div className="text-sm mt-1">{c.title}</div>
                  <div className="text-[11px] text-stone-400 mt-1">{c.minSpend ? t(`Min. spend AED ${c.minSpend}`, `满 AED ${c.minSpend} 可用`) : t("No minimum", "无门槛")} · {t("till", "至")} {c.expiresAt || "—"}</div>
                  <div className="flex justify-between items-center mt-4"><span className="font-mono tracking-[.2em] text-sm">{c.code}</span>{c.status === "active" ? <Link href="/book" className="btn btn-gold btn-sm">{t("Use", "使用")}</Link> : <span className="text-xs uppercase">{c.status}</span>}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "messages" && <Chat />}

      {tab === "profile" && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card p-6 space-y-4">
            <h3 className="font-display text-2xl">{t("Personal details", "个人信息")}</h3>
            <ImageUpload value={p.avatar} onChange={(v) => setP({ ...p, avatar: v })} round />
            <div className="grid sm:grid-cols-2 gap-4">
              <div><span className="label">{t("Name", "姓名")}</span><input className="input" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></div>
              <div><span className="label">WhatsApp</span><PhoneInput value={p.phone} onChange={(v) => setP({ ...p, phone: v })} /></div>
              <div><span className="label">{t("Area", "区域")}</span><select className="input" value={p.area} onChange={(e) => setP({ ...p, area: e.target.value })}><option value="">—</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
              <div><span className="label">{t("Birthday", "生日")}</span><input type="date" className="input" value={p.birthday} onChange={(e) => setP({ ...p, birthday: e.target.value })} /></div>
            </div>
            <div><span className="label">{t("Default address", "默认地址")}</span><input className="input" value={p.address} onChange={(e) => setP({ ...p, address: e.target.value })} /></div>
            <button onClick={async () => { const r = await act({ action: "profile", ...p }); if (r.ok) setMsg(t("Saved ✓", "已保存 ✓")); }} className="btn btn-gold">{t("Save", "保存")}</button>
            {msg && <span className="text-sm text-emerald-600 ml-3">{msg}</span>}
          </div>
          <div className="card p-6 space-y-4 self-start">
            <h3 className="font-display text-2xl">{t("Change password", "修改密码")}</h3>
            <div><span className="label">{t("Current password", "当前密码")}</span><input type="password" className="input" value={pw.old} onChange={(e) => setPw({ ...pw, old: e.target.value })} /></div>
            <div><span className="label">{t("New password", "新密码")}</span><input type="password" className="input" value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} /></div>
            <button onClick={async () => { const r = await act({ action: "password", ...pw }, t("Password updated ✓", "密码已更新 ✓")); if (r.ok) setPw({ old: "", password: "" }); }} className="btn btn-dark">{t("Update password", "更新密码")}</button>
          </div>
        </div>
      )}

      {rate && (
        <Modal title={t("Rate your experience", "评价本次服务")} onClose={() => setRate(null)}>
          <div className="flex gap-2 justify-center">{[1, 2, 3, 4, 5].map((s) => <button key={s} onClick={() => setStars(s)}><Star size={32} className={s <= stars ? "fill-gold text-gold" : "text-stone-300"} /></button>)}</div>
          <textarea className="input mt-5" rows={3} placeholder={t("Tell us about it…", "说说您的感受…")} value={review} onChange={(e) => setReview(e.target.value)} />
          <button onClick={async () => { await act({ action: "rate", id: rate.id, rating: stars, review }); setRate(null); }} className="btn btn-gold w-full mt-4">{t("Submit", "提交")}</button>
        </Modal>
      )}
    </DashShell>
  );
}
