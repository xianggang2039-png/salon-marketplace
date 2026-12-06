"use client";
import { useMemo, useState } from "react";
import Link from "@/components/L";
import { TrendingUp, CalendarDays, Users, Banknote, AlertTriangle, Store, HandCoins, Sparkles } from "lucide-react";
import { useLang } from "../LangProvider";
import { Avatar, Stat, StatusBadge } from "../ui";
import { ask } from "../dialog";
import { aed, r2, todayDubai } from "@/lib/utils";
import { useAct, type BookingRow, type UserRow, type PartnerRow, type ItemRow } from "./common";
import type { DoneRow } from "@/lib/manageData";

function Bars({ data }: { data: { d: string; rev: number; fee: number }[] }) {
  const { t } = useLang();
  const max = Math.max(1, ...data.map((x) => x.rev));
  return (
    <div>
      <div className="flex items-end gap-1.5 h-48">
        {data.map((x) => (
          <div key={x.d} className="flex-1 flex flex-col items-center justify-end h-full group relative">
            <div className="absolute -top-8 hidden group-hover:block text-[11px] bg-ink text-white rounded px-2 py-1 whitespace-nowrap z-10">{x.d}: {aed(x.rev)}</div>
            <div className="w-full rounded-t-md bg-gradient-to-t from-gold-dark to-gold-light relative" style={{ height: `${(x.rev / max) * 100}%`, minHeight: 2 }}>
              <div className="absolute bottom-0 inset-x-0 bg-ink/70 rounded-t-sm" style={{ height: `${x.rev ? (x.fee / x.rev) * 100 : 0}%` }} />
            </div>
            <div className="text-[11px] text-stone-400 mt-1">{x.d.slice(8)}</div>
          </div>
        ))}
      </div>
      <div className="flex gap-4 text-[11px] text-stone-500 mt-3"><span className="flex items-center gap-1"><span className="h-2 w-2 bg-gold rounded-sm" />{t("Revenue", "营业额")}</span><span className="flex items-center gap-1"><span className="h-2 w-2 bg-ink/70 rounded-sm" />{t("Platform commission", "平台佣金")}</span></div>
    </div>
  );
}

const lastNDays = (n: number) => Array.from({ length: n }, (_, i) => new Date(Date.now() + 4 * 3600000 - (n - 1 - i) * 86400000).toISOString().slice(0, 10));

export function Dashboard({ done, recent, staff, top, lowStock, pendingPartners, base, isAdmin }: { done: DoneRow[]; recent: BookingRow[]; staff: UserRow[]; top: { name: string; n: number; rev: number }[]; lowStock: ItemRow[]; pendingPartners: number; base: string; isAdmin: boolean }) {
  const { t } = useLang();
  const today = todayDubai();
  const month = today.slice(0, 7);
  const dT = done.filter((b) => b.date === today);
  const dM = done.filter((b) => b.date.startsWith(month));
  const sum = (a: DoneRow[], f: (b: DoneRow) => number) => r2(a.reduce((s, b) => s + f(b), 0));
  const chart = lastNDays(14).map((d) => { const x = done.filter((b) => b.date === d); return { d, rev: sum(x, (b) => b.base), fee: sum(x, (b) => (isAdmin ? b.platformFee : b.platformFee)) }; });
  const upcomingToday = recent.filter((b) => b.date === today && !["completed", "cancelled"].includes(b.status));
  const unassigned = recent.filter((b) => !b.staffId && ["pending", "confirmed"].includes(b.status));
  const onDuty = staff.filter((s) => s.onDuty);
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat dark label={t("Today revenue", "今日营业额")} value={aed(sum(dT, (b) => b.base))} sub={`${dT.length} ${t("completed", "已完成")} · ${upcomingToday.length} ${t("upcoming", "待服务")}`} icon={<TrendingUp size={16} />} />
        <Stat label={t("Month revenue", "本月营业额")} value={aed(sum(dM, (b) => b.base))} sub={`${dM.length} ${t("bookings", "单")}`} icon={<CalendarDays size={16} />} />
        <Stat label={isAdmin ? t("Month commission earned", "本月平台佣金") : t("Month net (after commission)", "本月净收入")} value={aed(isAdmin ? sum(dM, (b) => b.platformFee) : sum(dM, (b) => b.partnerNet))} sub={isAdmin ? t("Incl. flagship revenue", "含旗舰店收入") : `${t("Commission paid", "已付佣金")} ${aed(sum(dM, (b) => b.platformFee))}`} icon={<HandCoins size={16} />} />
        <Stat label={t("Staff on duty", "在岗员工")} value={`${onDuty.length}/${staff.length}`} sub={`${t("Cash today", "今日现金")} ${aed(sum(dT, (b) => b.cashCollected))}`} icon={<Users size={16} />} />
      </div>
      {(unassigned.length > 0 || lowStock.length > 0 || pendingPartners > 0) && (
        <div className="grid md:grid-cols-3 gap-4">
          {unassigned.length > 0 && <Link href={`${base}?tab=${isAdmin ? "bookings" : "orders"}`} className="card p-4 flex items-center gap-3 border-l-4 border-l-amber-400"><AlertTriangle className="text-amber-500" /><div><div className="font-medium">{unassigned.length} {t("bookings need an artist", "个订单待派单")}</div><div className="text-xs text-stone-500">{t("Assign now", "立即派单")} →</div></div></Link>}
          {lowStock.length > 0 && <Link href={`${base}?tab=inventory`} className="card p-4 flex items-center gap-3 border-l-4 border-l-rose"><AlertTriangle className="text-rose" /><div><div className="font-medium">{lowStock.length} {t("items low in stock", "个物品低库存")}</div><div className="text-xs text-stone-500">{lowStock.slice(0, 2).map((i) => i.name).join(", ")}</div></div></Link>}
          {pendingPartners > 0 && <Link href={`${base}?tab=partners`} className="card p-4 flex items-center gap-3 border-l-4 border-l-gold"><Store className="text-gold" /><div><div className="font-medium">{pendingPartners} {t("partner applications", "个合作申请")}</div><div className="text-xs text-stone-500">{t("Review", "审核")} →</div></div></Link>}
        </div>
      )}
      <div className="grid lg:grid-cols-[1fr_340px] gap-6">
        <div className="card p-6"><div className="flex justify-between mb-6"><h3 className="font-display text-2xl">{t("Last 14 days", "近14天")}</h3><span className="text-sm text-stone-500">{aed(sum(done.filter((b) => chart.some((c) => c.d === b.date)), (b) => b.base))}</span></div><Bars data={chart} /></div>
        <div className="card p-6">
          <h3 className="font-display text-2xl mb-4">{t("On duty now", "当前在岗")}</h3>
          <div className="space-y-3 max-h-64 overflow-auto">{onDuty.map((s) => <div key={s.id} className="flex items-center gap-3"><Avatar src={s.avatar} name={s.name} size={36} /><div className="flex-1"><div className="text-sm">{s.name}</div><div className="text-[11px] text-gold uppercase">{s.title}</div></div><span className="h-2 w-2 rounded-full bg-emerald-500 pulse-ring" /></div>)}{!onDuty.length && <div className="text-sm text-stone-400">{t("Nobody clocked in", "暂无人上班")}</div>}</div>
        </div>
      </div>
      <div className="grid lg:grid-cols-[1fr_340px] gap-6">
        <div className="card overflow-x-auto">
          <div className="p-5 flex justify-between"><h3 className="font-display text-2xl">{t("Latest bookings", "最新订单")}</h3><Link href={`${base}?tab=${isAdmin ? "bookings" : "orders"}`} className="text-xs text-gold uppercase tracking-widest">{t("All", "全部")} →</Link></div>
          <table className="tbl"><tbody>{recent.slice(0, 8).map((b) => <tr key={b.id}><td className="font-mono text-xs">{b.code}</td><td>{b.customerName}</td><td className="text-xs">{b.date} {b.time}</td><td className="text-xs">{b.staffName || "—"}</td><td><StatusBadge s={b.status} /></td><td className="font-medium">{aed(b.total)}</td></tr>)}</tbody></table>
        </div>
        <div className="card p-6">
          <h3 className="font-display text-2xl mb-4 flex items-center gap-2"><Sparkles size={18} className="text-gold" />{t("Top treatments", "热门项目")}</h3>
          <div className="space-y-3">{top.map((s, i) => <div key={s.name}><div className="flex justify-between text-sm"><span className="truncate pr-2">{i + 1}. {s.name}</span><span className="text-stone-500 shrink-0">{s.n}×</span></div><div className="h-1.5 bg-cream rounded-full mt-1"><div className="h-full bg-gold rounded-full" style={{ width: `${(s.n / (top[0]?.n || 1)) * 100}%` }} /></div></div>)}</div>
        </div>
      </div>
    </div>
  );
}

export function ReportsPanel({ done, staff, partners, isAdmin }: { done: DoneRow[]; staff: UserRow[]; partners: PartnerRow[]; isAdmin: boolean }) {
  const { t } = useLang();
  const { act, busy } = useAct();
  const [from, setFrom] = useState(lastNDays(30)[0]);
  const [to, setTo] = useState(todayDubai());
  const [view, setView] = useState<"staff" | "daily" | "settle">("staff");
  const list = useMemo(() => done.filter((b) => b.date >= from && b.date <= to), [done, from, to]);
  const sum = (a: DoneRow[], f: (b: DoneRow) => number) => r2(a.reduce((s, b) => s + f(b), 0));
  const sName = (id: number | null) => staff.find((s) => s.id === id)?.name || "—";

  const byStaff = Array.from(new Set(list.map((b) => b.staffId))).map((id) => { const x = list.filter((b) => b.staffId === id); return { id, n: x.length, svc: sum(x, (b) => b.items), rev: sum(x, (b) => b.base), com: sum(x, (b) => b.staffCommission), cash: sum(x, (b) => b.cashCollected), home: x.filter((b) => b.type === "home").length }; }).sort((a, b) => b.rev - a.rev);
  const daily = Array.from(new Set(list.map((b) => `${b.date}|${b.staffId}`))).sort().reverse().map((k) => { const [d, s] = k.split("|"); const x = list.filter((b) => b.date === d && String(b.staffId) === s); return { d, s: Number(s), n: x.length, svc: sum(x, (b) => b.items), rev: sum(x, (b) => b.base), com: sum(x, (b) => b.staffCommission), cash: sum(x, (b) => b.cashCollected) }; });
  const settle = partners.map((p) => {
    const x = done.filter((b) => b.partnerId === p.id && !b.settled);
    const platformCollected = x.filter((b) => ["card", "wallet"].includes(b.paymentMethod));
    const partnerCollected = x.filter((b) => !["card", "wallet"].includes(b.paymentMethod));
    const net = r2(sum(platformCollected, (b) => b.partnerNet) - sum(partnerCollected, (b) => b.platformFee));
    return { p, n: x.length, gross: sum(x, (b) => b.base), fee: sum(x, (b) => b.platformFee), partnerNet: sum(x, (b) => b.partnerNet), cash: sum(x, (b) => b.cashCollected), net };
  }).filter((s) => s.p.type !== "hq");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 items-center">
        <div className="inline-flex rounded-full bg-cream p-1 gap-1">{([["staff", t("Staff performance", "员工业绩")], ["daily", t("Daily by staff", "每日明细")], ...(isAdmin ? [["settle", t("Partner settlement", "合作方结算")]] : [])] as [string, string][]).map(([k, l]) => <button key={k} onClick={() => setView(k as "staff")} className={`px-4 py-1.5 rounded-full text-xs ${view === k ? "bg-ink text-white" : ""}`}>{l}</button>)}</div>
        {view !== "settle" && <><input type="date" className="input w-auto" value={from} onChange={(e) => setFrom(e.target.value)} /><span>→</span><input type="date" className="input w-auto" value={to} onChange={(e) => setTo(e.target.value)} /></>}
      </div>
      {view !== "settle" && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <Stat dark label={t("Bookings", "订单")} value={list.length} />
          <Stat label={t("Services", "服务项")} value={sum(list, (b) => b.items)} />
          <Stat label={t("Revenue", "营业额")} value={aed(sum(list, (b) => b.base))} />
          <Stat label={t("Staff commission", "员工佣金")} value={aed(sum(list, (b) => b.staffCommission))} />
          <Stat label={isAdmin ? t("Platform commission", "平台佣金") : t("Paid to platform", "支付平台佣金")} value={aed(sum(list, (b) => b.platformFee))} icon={<Banknote size={16} />} />
        </div>
      )}
      {view === "staff" && (
        <div className="card overflow-x-auto"><table className="tbl"><thead><tr><th>{t("Staff", "员工")}</th><th>{t("Bookings", "订单")}</th><th>{t("At home", "上门")}</th><th>{t("Services", "服务项")}</th><th>{t("Revenue", "营业额")}</th><th>{t("Commission", "佣金")}</th><th>{t("Cash held", "收现金")}</th></tr></thead>
          <tbody>{byStaff.map((r) => { const s = staff.find((x) => x.id === r.id); return <tr key={String(r.id)}><td><div className="flex items-center gap-2"><Avatar src={s?.avatar} name={s?.name || "?"} size={30} />{s?.name || "—"}</div></td><td>{r.n}</td><td>{r.home}</td><td>{r.svc}</td><td className="font-medium">{aed(r.rev)}</td><td className="text-gold-dark font-medium">{aed(r.com)}</td><td>{aed(r.cash)}</td></tr>; })}</tbody></table></div>
      )}
      {view === "daily" && (
        <div className="card overflow-x-auto"><table className="tbl"><thead><tr><th>{t("Date", "日期")}</th><th>{t("Staff", "员工")}</th><th>{t("Bookings", "订单")}</th><th>{t("Services", "服务项")}</th><th>{t("Revenue", "营业额")}</th><th>{t("Commission", "佣金")}</th><th>{t("Cash", "现金")}</th></tr></thead>
          <tbody>{daily.map((r) => <tr key={`${r.d}-${r.s}`}><td>{r.d}</td><td>{sName(r.s)}</td><td>{r.n}</td><td>{r.svc}</td><td>{aed(r.rev)}</td><td className="text-gold-dark">{aed(r.com)}</td><td>{aed(r.cash)}</td></tr>)}</tbody></table></div>
      )}
      {view === "settle" && (
        <div className="card overflow-x-auto">
          <div className="p-5 text-sm text-stone-500">{t("Unsettled completed bookings. Card/wallet payments are collected by the platform (we owe partner net); cash/salon payments are collected by partners (they owe our commission).", "未结算的已完成订单。银行卡/会员卡由平台收款（平台应付合作方净额）；现金/到店由合作方收款（合作方应付平台佣金）。")}</div>
          <table className="tbl"><thead><tr><th>{t("Partner", "合作方")}</th><th>{t("Rate", "抽佣")}</th><th>{t("Jobs", "订单")}</th><th>{t("Gross", "营业额")}</th><th>{t("Our commission", "平台佣金")}</th><th>{t("Partner net", "合作方净额")}</th><th>{t("Cash collected", "现金")}</th><th>{t("Balance", "结算余额")}</th><th></th></tr></thead>
            <tbody>{settle.map((s) => <tr key={s.p.id}><td className="font-medium">{s.p.name}</td><td>{s.p.commissionRate}%</td><td>{s.n}</td><td>{aed(s.gross)}</td><td className="text-gold-dark">{aed(s.fee)}</td><td>{aed(s.partnerNet)}</td><td>{aed(s.cash)}</td><td className={s.net >= 0 ? "text-emerald-700 font-medium" : "text-rose font-medium"}>{s.net >= 0 ? t(`Pay partner ${aed(s.net)}`, `应付 ${aed(s.net)}`) : t(`Collect ${aed(-s.net)}`, `应收 ${aed(-s.net)}`)}</td><td>{s.n > 0 && <button disabled={busy} onClick={() => ask(t(`Mark all unsettled bookings of ${s.p.name} as settled?`, `确认将 ${s.p.name} 的未结算订单全部结算？`)).then((ok) => { if (ok) act({ action: "booking.settle", partnerId: s.p.id }, false, t("Settled ✓", "已结算 ✓")); })} className="btn btn-gold btn-sm">{t("Settle", "结算")}</button>}</td></tr>)}</tbody></table>
        </div>
      )}
    </div>
  );
}
