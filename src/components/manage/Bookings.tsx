"use client";
import { useMemo, useState } from "react";
import Link from "@/components/L";
import { Search, Eye, Home, Store, MessageSquare, Download } from "lucide-react";
import { useLang } from "../LangProvider";
import { Modal, StatusBadge, WaButton, Empty } from "../ui";
import { STATUS, aed, fmtDate, r2 } from "@/lib/utils";
import { useAct, type BookingRow, type UserRow, type PartnerRow } from "./common";

export default function BookingsPanel({ bookings, staff, partners, isAdmin, base }: { bookings: BookingRow[]; staff: UserRow[]; partners: PartnerRow[]; isAdmin: boolean; base: string }) {
  const { t, lang } = useLang();
  const { act, busy } = useAct();
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [pf, setPf] = useState("");
  const [q, setQ] = useState("");
  const [date, setDate] = useState("");
  const [view, setView] = useState<BookingRow | null>(null);
  const [cash, setCash] = useState("");
  const [notes, setNotes] = useState("");

  const list = useMemo(() => bookings.filter((b) =>
    (!status || b.status === status) && (!type || b.type === type) && (!pf || b.partnerId === Number(pf)) && (!date || b.date === date) &&
    (!q || `${b.code} ${b.customerName} ${b.customerPhone} ${b.staffName} ${b.area}`.toLowerCase().includes(q.toLowerCase()))
  ), [bookings, status, type, pf, q, date]);

  const exportCsv = () => {
    const rows = [["Code", "Date", "Time", "Type", "Status", "Customer", "Phone", "Partner", "Staff", "Total", "Payment", "Cash", "Platform fee", "Partner net", "Staff commission"], ...list.map((b) => [b.code, b.date, b.time, b.type, b.status, b.customerName, b.customerPhone, b.partnerName, b.staffName, b.total, b.paymentMethod, b.cashCollected, b.platformFee, b.partnerNet, b.staffCommission])];
    const blob = new Blob([rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `bookings-${Date.now()}.csv`; a.click();
  };

  const counts = Object.keys(STATUS).map((s) => [s, bookings.filter((b) => b.status === s).length] as const);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setStatus("")} className={`chip px-3 py-1.5 ${!status ? "bg-ink text-white" : "bg-white border border-gold/20"}`}>{t("All", "全部")} {bookings.length}</button>
        {counts.map(([s, n]) => <button key={s} onClick={() => setStatus(s)} className={`chip px-3 py-1.5 ${status === s ? "bg-ink text-white" : "bg-white border border-gold/20"}`}>{lang === "zh" ? STATUS[s].zh : STATUS[s].en} {n}</button>)}
      </div>
      <div className="card p-3 flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[200px]"><Search size={14} className="absolute left-3 top-3 text-stone-400" /><input className="input pl-8" placeholder={t("Search code, client, phone, staff…", "搜索编号、客户、电话、员工…")} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <input type="date" aria-label="Filter by date" className="input w-auto" value={date} onChange={(e) => setDate(e.target.value)} />
        <select aria-label="Filter by type" className="input w-auto" value={type} onChange={(e) => setType(e.target.value)}><option value="">{t("All types", "全部类型")}</option><option value="store">{t("Salon", "到店")}</option><option value="home">{t("At home", "上门")}</option></select>
        {isAdmin && <select aria-label="Filter by partner" className="input w-auto" value={pf} onChange={(e) => setPf(e.target.value)}><option value="">{t("All partners", "全部门店")}</option>{partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>}
        <button onClick={exportCsv} className="btn btn-outline btn-sm"><Download size={13} />CSV</button>
      </div>
      <div className="card overflow-x-auto">
        <table className="tbl">
          <thead><tr><th>{t("Booking", "订单")}</th><th>{t("Client", "客户")}</th><th>{t("When", "时间")}</th>{isAdmin && <th>{t("Partner", "门店")}</th>}<th>{t("Artist", "美容师")}</th><th>{t("Status", "状态")}</th><th>{t("Total", "金额")}</th><th>{t("Payment", "支付")}</th><th></th></tr></thead>
          <tbody>
            {list.slice(0, 300).map((b) => {
              const team = staff.filter((s) => isAdmin ? true : s.partnerId === b.partnerId);
              return (
                <tr key={b.id}>
                  <td><div className="font-mono text-xs">{b.code}</div><div className="mt-0.5">{b.type === "home" ? <span className="chip bg-ink text-white"><Home size={10} />{t("At home", "上门")}</span> : <span className="chip bg-cream"><Store size={10} />{t("Salon", "到店")}</span>}</div></td>
                  <td><div className="font-medium">{b.customerName}</div><div className="flex gap-1 mt-1"><WaButton phone={b.customerPhone} small text={`Hello ${b.customerName}, Lumière here regarding booking ${b.code}.`} /><Link href={`${base}?tab=messages&with=${b.customerId}`} aria-label="Chat with client" className="chip bg-cream"><MessageSquare size={10} /></Link></div></td>
                  <td className="whitespace-nowrap">{b.date}<div className="text-xs text-stone-400">{b.time} · {b.area}</div></td>
                  {isAdmin && <td className="max-w-[150px] truncate">{b.partnerName}</td>}
                  <td>
                    <select aria-label="Assign artist" disabled={busy || ["completed", "cancelled"].includes(b.status)} className="input py-1 text-xs w-36" value={b.staffId || ""} onChange={(e) => act({ action: "booking.update", id: b.id, staffId: e.target.value || null })}>
                      <option value="">{t("— Unassigned —", "— 未分配 —")}</option>
                      {team.map((s) => <option key={s.id} value={s.id}>{s.onDuty ? "● " : ""}{s.name}</option>)}
                    </select>
                  </td>
                  <td><StatusBadge s={b.status} /></td>
                  <td className="whitespace-nowrap font-medium">{aed(b.total)}</td>
                  <td className="text-xs whitespace-nowrap">{b.paymentMethod}{b.paid ? " ✓" : ""}{b.cashCollected ? <div className="text-stone-400">{t("cash", "现金")} {aed(b.cashCollected)}</div> : null}</td>
                  <td><button aria-label="View booking" onClick={() => { setView(b); setCash(String(r2(b.total - b.cardPaid))); setNotes(b.notes); }} className="p-2.5 rounded-full hover:bg-cream"><Eye size={15} /></button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!list.length && <Empty text={t("No bookings", "暂无订单")} />}
      </div>

      {view && (
        <Modal wide title={`${t("Booking", "订单")} ${view.code}`} onClose={() => setView(null)}>
          <div className="grid md:grid-cols-2 gap-6 text-sm">
            <div className="space-y-2">
              <div className="flex justify-between"><span className="text-stone-500">{t("Status", "状态")}</span><StatusBadge s={view.status} /></div>
              <div className="flex justify-between"><span className="text-stone-500">{t("Client", "客户")}</span><span>{view.customerName} · {view.customerPhone}</span></div>
              <div className="flex justify-between"><span className="text-stone-500">{t("When", "时间")}</span><span>{view.date} {view.time}</span></div>
              <div className="flex justify-between gap-4"><span className="text-stone-500">{t("Where", "地点")}</span><span className="text-right">{view.address}, {view.area}</span></div>
              <div className="flex justify-between"><span className="text-stone-500">{t("Partner / artist", "门店 / 美容师")}</span><span>{view.partnerName} · {view.staffName || "—"}</span></div>
              <div className="pt-3 border-t border-gold/10 space-y-1">
                {view.items.map((i) => <div key={i.id} className="flex justify-between"><span>{lang === "zh" && i.nameZh ? i.nameZh : i.name} <span className="text-xs text-stone-400">({i.duration}′ · {i.status})</span></span><span>{aed(i.price)}</span></div>)}
              </div>
              <div className="pt-3 border-t border-gold/10 space-y-1">
                <div className="flex justify-between"><span>{t("Subtotal", "小计")}</span><span>{aed(view.subtotal)}</span></div>
                {view.homeFee > 0 && <div className="flex justify-between"><span>{t("Home fee", "上门费")}</span><span>{aed(view.homeFee)}</span></div>}
                {view.discount > 0 && <div className="flex justify-between text-emerald-600"><span>{t("Discount", "优惠")} {view.couponCode}</span><span>−{aed(view.discount)}</span></div>}
                <div className="flex justify-between"><span>VAT</span><span>{aed(view.vat)}</span></div>
                <div className="flex justify-between font-medium"><span>{t("Total", "合计")}</span><span>{aed(view.total)}</span></div>
                {view.cardPaid > 0 && <div className="flex justify-between text-gold-dark"><span>{t("Member card", "会员卡")}</span><span>−{aed(view.cardPaid)}</span></div>}
              </div>
              {view.status === "completed" && (
                <div className="pt-3 border-t border-gold/10 space-y-1 bg-cream/60 rounded-xl p-3">
                  <div className="flex justify-between"><span>{t("Platform commission", "平台佣金")} ({view.commissionRate}%)</span><span className="font-medium">{aed(view.platformFee)}</span></div>
                  <div className="flex justify-between"><span>{t("Partner net", "门店净收入")}</span><span>{aed(view.partnerNet)}</span></div>
                  <div className="flex justify-between"><span>{t("Staff commission", "员工佣金")}</span><span>{aed(view.staffCommission)}</span></div>
                  <div className="flex justify-between"><span>{t("Cash collected", "收取现金")}</span><span>{aed(view.cashCollected)}</span></div>
                  <div className="flex justify-between"><span>{t("Settled", "已结算")}</span><span>{view.settled ? "✓" : "—"}</span></div>
                </div>
              )}
            </div>
            <div className="space-y-3">
              <div className="text-xs text-stone-500 space-y-1">
                <div>{t("Created", "创建")}: {fmtDate(view.createdAt)}</div>
                {view.departedAt && <div>{t("Departed", "出发")}: {fmtDate(view.departedAt)}</div>}
                {view.arrivedAt && <div>{t("Arrived", "到达")}: {fmtDate(view.arrivedAt)}</div>}
                {view.startedAt && <div>{t("Started", "开始")}: {fmtDate(view.startedAt)}</div>}
                {view.completedAt && <div>{t("Completed", "完成")}: {fmtDate(view.completedAt)}</div>}
                {view.rating && <div>★ {view.rating} {view.review}</div>}
              </div>
              <div><span className="label">{t("Change status", "修改状态")}</span>
                <div className="flex flex-wrap gap-1.5">{Object.keys(STATUS).filter((s) => s !== "completed").map((s) => <button key={s} disabled={busy || view.status === s} onClick={async () => { await act({ action: "booking.update", id: view.id, status: s }); setView({ ...view, status: s }); }} className={`chip border ${view.status === s ? "bg-ink text-white" : "border-gold/30 hover:bg-cream"}`}>{lang === "zh" ? STATUS[s].zh : STATUS[s].en}</button>)}</div>
              </div>
              {view.status !== "completed" && view.status !== "cancelled" && (
                <div className="card p-4 space-y-2">
                  <span className="label">{t("Checkout & complete", "结算并完成")}</span>
                  {view.paymentMethod === "cash" || view.paymentMethod === "salon" ? <input className="input" type="number" value={cash} onChange={(e) => setCash(e.target.value)} placeholder={t("Cash collected", "收取现金")} /> : null}
                  <button disabled={busy} onClick={async () => { await act({ action: "booking.update", id: view.id, status: "completed", cash: view.paymentMethod === "cash" || view.paymentMethod === "salon" ? cash : undefined }); setView(null); }} className="btn btn-gold w-full">{t("Mark completed & settle", "完成并结算")}</button>
                </div>
              )}
              <div><span className="label">{t("Internal notes", "内部备注")}</span><textarea className="input" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} /><button onClick={() => act({ action: "booking.update", id: view.id, notes })} className="btn btn-outline btn-sm mt-2">{t("Save notes", "保存备注")}</button></div>
              {!view.paid && <button onClick={async () => { await act({ action: "booking.update", id: view.id, paid: true }); setView({ ...view, paid: true }); }} className="btn btn-dark btn-sm">{t("Mark as paid", "标记已付款")}</button>}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
