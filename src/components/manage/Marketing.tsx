"use client";
import { useState } from "react";
import { Plus, CreditCard, Ticket, ScanLine, Megaphone, CheckCircle2, Ban, Search } from "lucide-react";
import { useLang } from "../LangProvider";
import { Modal, Empty } from "../ui";
import { toast } from "../dialog";
import { aed, fmtDate } from "@/lib/utils";
import { useAct, type CardRow, type CouponRow, type CardTxRow, type UserRow, type ServiceRow } from "./common";

export function CardsPanel({ cards, tx, customers, services }: { cards: CardRow[]; tx: CardTxRow[]; customers: UserRow[]; services: ServiceRow[] }) {
  const { t } = useLang();
  const { act, busy } = useAct();
  const [issue, setIssue] = useState<{ userId: string; name: string; type: string; amount: string; sessions: string; serviceId: string; expiresAt: string; note: string } | null>(null);
  const [top, setTop] = useState<{ card: CardRow; amount: string; sessions: string; note: string } | null>(null);
  const [view, setView] = useState<CardRow | null>(null);
  const [q, setQ] = useState("");
  const cn = (id: number) => customers.find((c) => c.id === id)?.name || `#${id}`;
  const list = cards.filter((c) => !q || `${c.code} ${c.name} ${cn(c.userId)}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative"><Search size={14} className="absolute left-3 top-3 text-stone-400" /><input className="input pl-8 w-64" placeholder={t("Search card / member…", "搜索卡号 / 会员…")} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="text-sm text-stone-500">{t("Outstanding balance", "未消费余额")}: <b>{aed(cards.filter((c) => c.status === "active").reduce((s, c) => s + c.balance, 0))}</b></div>
        <button onClick={() => setIssue({ userId: String(customers[0]?.id || ""), name: "Gold Value Card", type: "value", amount: "550", sessions: "10", serviceId: "", expiresAt: `${new Date().getFullYear() + 1}-12-31`, note: "Paid AED 500" })} className="btn btn-gold btn-sm ml-auto"><Plus size={13} />{t("Issue card", "发卡")}</button>
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {list.map((c) => (
          <div key={c.id} className={`rounded-3xl overflow-hidden shadow-xl ${c.status !== "active" ? "opacity-50" : ""}`}>
            <div className={`p-6 text-white bg-gradient-to-br ${c.type === "value" ? "from-gold to-gold-dark" : "from-cocoa to-ink"}`}>
              <div className="flex justify-between text-[11px] tracking-[.25em]"><span>{c.code}</span><span>{c.status.toUpperCase()}</span></div>
              <div className="font-display text-2xl mt-4">{c.name}</div>
              <div className="text-sm opacity-80">{cn(c.userId)}</div>
              <div className="flex justify-between items-end mt-3"><div className="font-display text-3xl">{c.type === "value" ? aed(c.balance) : `${c.sessions} ${t("sessions", "次")}`}</div><div className="text-[11px] opacity-70">{t("exp", "到期")} {c.expiresAt}</div></div>
            </div>
            <div className="bg-white p-3 flex gap-2">
              <button onClick={() => setTop({ card: c, amount: "", sessions: "", note: "" })} className="btn btn-outline btn-sm flex-1">{t("Top up", "充值")}</button>
              <button onClick={() => setView(c)} className="btn btn-outline btn-sm flex-1">{t("History", "流水")}</button>
              <button onClick={() => act({ action: "card.status", id: c.id, status: c.status === "active" ? "frozen" : "active" })} className="btn btn-outline btn-sm">{c.status === "active" ? <Ban size={12} /> : <CheckCircle2 size={12} />}</button>
            </div>
          </div>
        ))}
      </div>
      {!list.length && <div className="card"><Empty text={t("No cards", "暂无会员卡")} /></div>}
      {issue && (
        <Modal title={t("Issue membership card", "发放会员卡")} onClose={() => setIssue(null)}>
          <div className="space-y-4">
            <div><span className="label">{t("Member", "会员")}</span><select className="input" value={issue.userId} onChange={(e) => setIssue({ ...issue, userId: e.target.value })}>{customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.phone}</option>)}</select></div>
            <div className="grid grid-cols-2 gap-2">{[["value", t("Stored value", "储值卡")], ["sessions", t("Session package", "次卡")]].map(([k, l]) => <button key={k} onClick={() => setIssue({ ...issue, type: k, name: k === "value" ? "Gold Value Card" : "Package × 10" })} className={`rounded-xl border p-3 text-sm ${issue.type === k ? "border-gold bg-gold/5" : "border-stone-200"}`}>{l}</button>)}</div>
            <div><span className="label">{t("Card name", "卡名称")}</span><input className="input" value={issue.name} onChange={(e) => setIssue({ ...issue, name: e.target.value })} /></div>
            {issue.type === "value" ? <div><span className="label">{t("Balance AED (incl. bonus)", "余额 AED（含赠送）")}</span><input type="number" className="input" value={issue.amount} onChange={(e) => setIssue({ ...issue, amount: e.target.value })} /></div> : (
              <div className="grid grid-cols-2 gap-3"><div><span className="label">{t("Sessions", "次数")}</span><input type="number" className="input" value={issue.sessions} onChange={(e) => setIssue({ ...issue, sessions: e.target.value })} /></div><div><span className="label">{t("Service", "适用项目")}</span><select className="input" value={issue.serviceId} onChange={(e) => setIssue({ ...issue, serviceId: e.target.value })}><option value="">—</option>{services.map((s) => <option key={s.id} value={s.id}>{s.nameEn}</option>)}</select></div></div>
            )}
            <div className="grid grid-cols-2 gap-3"><div><span className="label">{t("Expires", "有效期")}</span><input type="date" className="input" value={issue.expiresAt} onChange={(e) => setIssue({ ...issue, expiresAt: e.target.value })} /></div><div><span className="label">{t("Note", "备注")}</span><input className="input" value={issue.note} onChange={(e) => setIssue({ ...issue, note: e.target.value })} /></div></div>
            <button disabled={busy} onClick={async () => { const r = await act({ action: "card.issue", ...issue }); if (r.ok) setIssue(null); }} className="btn btn-gold w-full"><CreditCard size={14} />{t("Issue", "发卡")}</button>
          </div>
        </Modal>
      )}
      {top && (
        <Modal title={`${t("Top up", "充值")} · ${top.card.code}`} onClose={() => setTop(null)}>
          <div className="space-y-4">
            {top.card.type === "value" ? <div><span className="label">AED</span><input type="number" className="input" value={top.amount} onChange={(e) => setTop({ ...top, amount: e.target.value })} /></div> : <div><span className="label">{t("Sessions", "次数")}</span><input type="number" className="input" value={top.sessions} onChange={(e) => setTop({ ...top, sessions: e.target.value })} /></div>}
            <div><span className="label">{t("Note", "备注")}</span><input className="input" value={top.note} onChange={(e) => setTop({ ...top, note: e.target.value })} /></div>
            <button disabled={busy} onClick={async () => { const r = await act({ action: "card.topup", cardId: top.card.id, amount: top.amount, sessions: top.sessions, note: top.note }); if (r.ok) setTop(null); }} className="btn btn-gold w-full">{t("Confirm", "确认")}</button>
          </div>
        </Modal>
      )}
      {view && (
        <Modal title={`${view.code} · ${t("History", "流水")}`} onClose={() => setView(null)}>
          {tx.filter((x) => x.cardId === view.id).map((x) => <div key={x.id} className="flex justify-between text-sm py-2 border-b border-stone-100"><span>{fmtDate(x.createdAt)} · {x.type} · {x.note}</span><span className={x.amount < 0 || x.sessions < 0 ? "text-rose" : "text-emerald-600"}>{x.amount ? aed(x.amount) : x.sessions}</span></div>)}
        </Modal>
      )}
    </div>
  );
}

export function CouponsPanel({ coupons, customers }: { coupons: CouponRow[]; customers: UserRow[] }) {
  const { t } = useLang();
  const { act, busy } = useAct();
  const [f, setF] = useState<{ target: string; title: string; type: string; value: string; minSpend: string; expiresAt: string; userIds: number[]; tier: string; count: string; code: string; reusable: boolean } | null>(null);
  const [st, setSt] = useState("active");
  const [codes, setCodes] = useState<string[]>([]);
  const cn = (id: number | null) => (id ? customers.find((c) => c.id === id)?.name || `#${id}` : t("Public", "通用"));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        {["active", "used", "void"].map((s) => <button key={s} onClick={() => setSt(s)} className={`chip px-3 py-1.5 ${st === s ? "bg-ink text-white" : "bg-white border border-gold/20"}`}>{s} ({coupons.filter((c) => c.status === s).length})</button>)}
        <button onClick={() => setF({ target: "users", title: "AED 20 off — thank you gift", type: "fixed", value: "20", minSpend: "100", expiresAt: `${new Date().getFullYear() + 1}-06-30`, userIds: [], tier: "Gold", count: "20", code: "", reusable: true })} className="btn btn-gold btn-sm ml-auto"><Plus size={13} />{t("Issue coupons", "发券")}</button>
      </div>
      {codes.length > 0 && <div className="card p-4 text-xs font-mono break-all bg-cream">{t("Generated", "已生成")}: {codes.join(", ")}</div>}
      <div className="card overflow-x-auto">
        <table className="tbl">
          <thead><tr><th>{t("Code", "券码")}</th><th>{t("Title", "名称")}</th><th>{t("Value", "面值")}</th><th>{t("Min spend", "门槛")}</th><th>{t("Owner", "持有人")}</th><th>{t("Expires", "到期")}</th><th>{t("Used", "使用")}</th><th></th></tr></thead>
          <tbody>
            {coupons.filter((c) => c.status === st).map((c) => (
              <tr key={c.id}><td className="font-mono text-xs tracking-wider">{c.code}{c.reusable && <span className="chip bg-cream ml-1">∞</span>}</td><td>{c.title}</td><td className="font-medium text-gold-dark">{c.type === "percent" ? `${c.value}%` : aed(c.value)}</td><td>{c.minSpend ? aed(c.minSpend) : "—"}</td><td className="text-xs">{cn(c.userId)}</td><td className="text-xs">{c.expiresAt}</td><td className="text-xs">{c.usedAt ? `${fmtDate(c.usedAt)} ${c.bookingCode}` : "—"}</td><td>{c.status === "active" && <button onClick={() => act({ action: "coupon.void", id: c.id })} className="chip bg-rose/10 text-rose">{t("Void", "作废")}</button>}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      {f && (
        <Modal wide title={t("Issue coupons", "发放优惠券")} onClose={() => setF(null)}>
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">{[["users", t("Selected members", "指定会员")], ["allCustomers", t("All customers", "全部客户")], ["tier", t("By tier", "按等级")], ["codes", t("Generate codes", "批量生成券码")], ["public", t("Public promo code", "公开优惠码")]].map(([k, l]) => <button key={k} onClick={() => setF({ ...f, target: k })} className={`chip px-3 py-1.5 border ${f.target === k ? "bg-ink text-white border-ink" : "border-stone-200"}`}>{l}</button>)}</div>
            {f.target === "users" && <div className="max-h-40 overflow-auto border rounded-xl p-2 grid sm:grid-cols-2 gap-1">{customers.map((c) => <label key={c.id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.userIds.includes(c.id)} onChange={(e) => setF({ ...f, userIds: e.target.checked ? [...f.userIds, c.id] : f.userIds.filter((x) => x !== c.id) })} />{c.name} <span className="text-xs text-stone-400">{c.tier}</span></label>)}</div>}
            {f.target === "tier" && <select className="input" value={f.tier} onChange={(e) => setF({ ...f, tier: e.target.value })}>{["Silver", "Gold", "Platinum", "Black"].map((x) => <option key={x}>{x}</option>)}</select>}
            {f.target === "codes" && <div><span className="label">{t("How many", "数量")}</span><input type="number" className="input" value={f.count} onChange={(e) => setF({ ...f, count: e.target.value })} /></div>}
            {f.target === "public" && <div className="grid grid-cols-2 gap-3"><div><span className="label">{t("Code", "优惠码")}</span><input className="input uppercase" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} /></div><label className="flex items-center gap-2 text-sm mt-6"><input type="checkbox" checked={f.reusable} onChange={(e) => setF({ ...f, reusable: e.target.checked })} />{t("Reusable", "可重复使用")}</label></div>}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2"><span className="label">{t("Title", "名称")}</span><input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
              <div><span className="label">{t("Type", "类型")}</span><select className="input" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}><option value="fixed">{t("Fixed AED", "固定金额")}</option><option value="percent">{t("Percent %", "百分比")}</option></select></div>
              <div><span className="label">{t("Value", "面值")}</span><input type="number" className="input" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} /></div>
              <div><span className="label">{t("Min spend AED", "最低消费")}</span><input type="number" className="input" value={f.minSpend} onChange={(e) => setF({ ...f, minSpend: e.target.value })} /></div>
              <div><span className="label">{t("Expires", "到期")}</span><input type="date" className="input" value={f.expiresAt} onChange={(e) => setF({ ...f, expiresAt: e.target.value })} /></div>
            </div>
            <button disabled={busy} onClick={async () => {
              const body: Record<string, unknown> = { action: "coupon.issue", title: f.title, type: f.type, value: f.value, minSpend: f.minSpend, expiresAt: f.expiresAt };
              if (f.target === "users") body.userIds = f.userIds; else if (f.target === "allCustomers") body.target = "allCustomers"; else if (f.target === "tier") { body.target = "tier"; body.tier = f.tier; } else if (f.target === "codes") body.count = f.count; else { body.code = f.code; body.reusable = f.reusable; }
              const r = await act(body); if (r.ok) { setCodes((r.codes as string[]) || []); setF(null); }
            }} className="btn btn-gold w-full"><Ticket size={14} />{t("Issue", "发放")}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export function RedeemPanel() {
  const { t } = useLang();
  const { act, busy } = useAct();
  const [code, setCode] = useState("");
  const [bk, setBk] = useState("");
  const [cp, setCp] = useState<CouponRow | null>(null);
  const [card, setCard] = useState({ code: "", amount: "", sessions: "", note: "" });
  const [msg, setMsg] = useState("");
  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="card p-6 space-y-4">
        <h3 className="font-display text-2xl flex items-center gap-2"><Ticket className="text-gold" size={20} />{t("Redeem coupon", "核销优惠券")}</h3>
        <div className="flex gap-2"><input className="input uppercase font-mono tracking-widest" placeholder="LM-XXXXXX" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} /><button disabled={busy} onClick={async () => { const r = await act({ action: "coupon.redeem", code, verifyOnly: true }, true); setCp(r.ok ? (r.coupon as CouponRow) : null); setMsg(r.ok ? "" : String(r.error)); }} className="btn btn-dark"><ScanLine size={14} />{t("Verify", "验证")}</button></div>
        {msg && <div className="text-sm text-rose">{msg}</div>}
        {cp && (
          <div className="rounded-2xl border-2 border-dashed border-gold p-5">
            <div className="font-display text-3xl text-gold-dark">{cp.type === "percent" ? `${cp.value}% OFF` : aed(cp.value)}</div>
            <div className="text-sm">{cp.title}</div>
            <div className="text-xs text-stone-500 mt-1">{t("Min spend", "门槛")} {aed(cp.minSpend)} · {t("exp", "到期")} {cp.expiresAt}</div>
            <input className="input mt-3" placeholder={t("Booking code / receipt", "订单号 / 小票号")} value={bk} onChange={(e) => setBk(e.target.value)} />
            <button disabled={busy} onClick={async () => { const r = await act({ action: "coupon.redeem", code, bookingCode: bk }, false, t("Coupon redeemed ✓", "核销成功 ✓")); if (r.ok) { setCp(null); setCode(""); } }} className="btn btn-gold w-full mt-3"><CheckCircle2 size={14} />{t("Redeem now", "确认核销")}</button>
          </div>
        )}
      </div>
      <div className="card p-6 space-y-4">
        <h3 className="font-display text-2xl flex items-center gap-2"><CreditCard className="text-gold" size={20} />{t("Charge member card", "会员卡扣款 / 扣次")}</h3>
        <div><span className="label">{t("Card number", "卡号")}</span><input className="input uppercase font-mono tracking-widest" placeholder="LMC-100001" value={card.code} onChange={(e) => setCard({ ...card, code: e.target.value.toUpperCase() })} /></div>
        <div className="grid grid-cols-2 gap-3"><div><span className="label">{t("Amount AED", "金额 AED")}</span><input type="number" className="input" value={card.amount} onChange={(e) => setCard({ ...card, amount: e.target.value })} /></div><div><span className="label">{t("or Sessions", "或次数")}</span><input type="number" className="input" value={card.sessions} onChange={(e) => setCard({ ...card, sessions: e.target.value })} /></div></div>
        <div><span className="label">{t("Service / note", "项目 / 备注")}</span><input className="input" value={card.note} onChange={(e) => setCard({ ...card, note: e.target.value })} /></div>
        <button disabled={busy} onClick={async () => { const r = await act({ action: "card.consume", ...card }, false, t("Card charged ✓", "扣款成功 ✓")); if (r.ok) setCard({ code: "", amount: "", sessions: "", note: "" }); }} className="btn btn-gold w-full"><ScanLine size={14} />{t("Charge card", "确认扣款")}</button>
      </div>
    </div>
  );
}

export function BroadcastPanel({ isAdmin, users }: { isAdmin: boolean; users: UserRow[] }) {
  const { t } = useLang();
  const { act, busy } = useAct();
  const [f, setF] = useState({ target: isAdmin ? "customers" : "staff", userId: "", title: "", body: "", link: "/book" });
  return (
    <div className="card p-6 space-y-4 max-w-2xl">
      <h3 className="font-display text-2xl flex items-center gap-2"><Megaphone className="text-gold" size={20} />{t("Push notification", "推送通知")}</h3>
      <p className="text-xs text-stone-500">{t("Delivered in-app and as lock-screen push to devices with alerts enabled.", "以站内通知和息屏推送方式发送到已开启提醒的设备。")}</p>
      {isAdmin && <div className="flex flex-wrap gap-2">{[["customers", t("All customers", "全部客户")], ["staff", t("All staff", "全部员工")], ["partners", t("All partners", "全部合作方")], ["all", t("Everyone", "所有人")], ["user", t("One person", "指定个人")]].map(([k, l]) => <button key={k} onClick={() => setF({ ...f, target: k })} className={`chip px-3 py-1.5 border ${f.target === k ? "bg-ink text-white border-ink" : "border-stone-200"}`}>{l}</button>)}</div>}
      {!isAdmin && <div className="text-sm text-stone-500">{t("Sends to all staff in your team.", "发送给您团队的全部员工。")}</div>}
      {f.target === "user" && <select className="input" value={f.userId} onChange={(e) => setF({ ...f, userId: e.target.value })}><option value="">—</option>{users.map((u) => <option key={u.id} value={u.id}>{u.name} · {u.role}</option>)}</select>}
      <div><span className="label">{t("Title", "标题")}</span><input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="✨ Weekend glow: 20% off HydraFacial" /></div>
      <div><span className="label">{t("Message", "内容")}</span><textarea className="input" rows={3} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></div>
      <div><span className="label">{t("Link", "跳转链接")}</span><input className="input" value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} /></div>
      <button disabled={busy || !f.title} onClick={async () => { const r = await act({ action: "broadcast", ...f }, false, false); if (r.ok) { toast(t(`Sent to ${r.sent} people ✓`, `已发送给 ${r.sent} 人 ✓`), "ok"); setF({ ...f, title: "", body: "" }); } }} className="btn btn-gold w-full"><Megaphone size={14} />{t("Send now", "立即发送")}</button>
    </div>
  );
}
