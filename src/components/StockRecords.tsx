"use client";
import { useMemo, useState } from "react";
import { Check, CheckCircle2, Clock3, Download, FileImage, Filter, Hand, PackageCheck, XCircle } from "lucide-react";
import { useLang } from "./LangProvider";
import { Avatar, Empty, Modal } from "./ui";
import { toast } from "./dialog";
import { fmtDate, post } from "@/lib/utils";
import type { ScanItem } from "./StockScanner";

export type Movement = { id: number; item: string; sku?: string; qty: number; type: string; method?: string; note: string; bookingCode: string; evidence?: string; createdAt: Date | string; userName?: string; warehouse?: string };
export type Requisition = { id: number; itemId: number; item: string; sku: string; qty: number; note: string; bookingCode: string; status: string; requester: string; avatar?: string; warehouse?: string; createdAt: Date | string; reviewedAt?: Date | string | null };

const methodLabel = (m: string | undefined, t: (a: string, b: string) => string) => ({ scan: t("Scan", "扫码"), photo: t("Photo", "拍照"), requisition: t("Requisition", "领料"), system: t("System", "系统"), manual: t("Manual", "手工") }[m || "manual"] || m || "—");

export function MovementLog({ moves, title, showUser = false }: { moves: Movement[]; title?: string; showUser?: boolean }) {
  const { t } = useLang();
  const [kind, setKind] = useState("all");
  const [q, setQ] = useState("");
  const [preview, setPreview] = useState("");
  const list = useMemo(() => moves.filter((m) => (kind === "all" || m.type === kind) && (!q || `${m.item} ${m.sku || ""} ${m.bookingCode} ${m.note}`.toLowerCase().includes(q.toLowerCase()))), [moves, kind, q]);
  const totalIn = list.filter((m) => m.type === "in").reduce((a, m) => a + m.qty, 0);
  const totalOut = list.filter((m) => m.type === "out").reduce((a, m) => a + m.qty, 0);
  const exportCsv = () => {
    const rows = [["Time", "Item", "SKU", "Type", "Qty", "Method", "Booking", "Note", "Operator", "Photo"], ...list.map((m) => [fmtDate(m.createdAt), m.item, m.sku || "", m.type, m.qty, m.method || "manual", m.bookingCode, m.note, m.userName || "", m.evidence ? "yes" : "no"])];
    const blob = new Blob([rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `stock-movements-${Date.now()}.csv`; a.click();
    toast(t("CSV downloaded", "CSV 已下载"), "ok");
  };
  return (
    <div className="card overflow-hidden">
      <div className="p-4 sm:p-5 border-b hairline flex flex-wrap items-center gap-3 justify-between">
        <div><h3 className="font-display text-2xl">{title || t("Stock movement history", "出入库记录")}</h3><div className="text-xs text-stone-500 mt-1">{list.length} {t("records", "条记录")} · <span className="text-emerald-700">+{totalIn}</span> / <span className="text-rose">−{totalOut}</span></div></div>
        <button onClick={exportCsv} className="btn btn-outline btn-sm"><Download size={13} />CSV</button>
      </div>
      <div className="p-3 flex flex-wrap gap-2 items-center border-b hairline">
        <div className="flex rounded-full bg-cream p-1 text-xs">{[["all", t("All", "全部")], ["in", t("Stock in", "入库")], ["out", t("Stock out", "出库")]].map(([k, l]) => <button key={k} onClick={() => setKind(k)} className={`px-3 py-1.5 rounded-full ${kind === k ? "bg-ink text-white" : ""}`}>{l}</button>)}</div>
        <div className="relative flex-1 min-w-[170px]"><Filter size={13} className="absolute left-3 top-3 text-stone-400" /><input className="input pl-8 py-2 text-sm" placeholder={t("Search item, booking, note…", "搜索物品、订单、备注…")} value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </div>
      <div className="overflow-x-auto">
        <table className="tbl"><thead><tr><th>{t("Time", "时间")}</th><th>{t("Item / SKU", "物品 / 编码")}</th><th>{t("Type", "类型")}</th><th>{t("Qty", "数量")}</th><th>{t("Method", "方式")}</th><th>{t("Booking / note", "订单 / 备注")}</th>{showUser && <th>{t("Operator", "操作人")}</th>}<th>{t("Proof", "凭证")}</th></tr></thead>
          <tbody>{list.map((m) => <tr key={m.id}>
            <td className="text-xs whitespace-nowrap">{fmtDate(m.createdAt)}</td>
            <td><div className="font-medium">{m.item}</div><div className="font-mono text-[11px] text-stone-400">{m.sku || "—"}</div></td>
            <td>{m.type === "in" ? <span className="chip bg-emerald-50 text-emerald-700">{t("In", "入库")}</span> : <span className="chip bg-rose/10 text-rose">{t("Out", "出库")}</span>}</td>
            <td className={`font-medium ${m.type === "in" ? "text-emerald-700" : "text-rose"}`}>{m.type === "in" ? "+" : "−"}{m.qty}</td>
            <td><span className="chip bg-cream">{methodLabel(m.method, t)}</span></td>
            <td className="max-w-[220px]"><div className="font-mono text-xs">{m.bookingCode || "—"}</div><div className="text-xs text-stone-500 truncate">{m.note}</div></td>
            {showUser && <td className="text-xs">{m.userName || "—"}</td>}
            <td>{m.evidence ? <button onClick={() => setPreview(m.evidence || "")} className="flex items-center gap-1 text-gold-dark text-xs"><img src={m.evidence} alt="" className="h-8 w-8 rounded object-cover" /><FileImage size={12} /></button> : <span className="text-stone-300">—</span>}</td>
          </tr>)}</tbody></table>
        {!list.length && <Empty text={t("No stock movements yet", "暂无出入库记录")} />}
      </div>
      {preview && <Modal title={t("Photo evidence", "照片凭证")} onClose={() => setPreview("")}><img src={preview} alt="Evidence" className="w-full max-h-[65vh] object-contain rounded-xl" /></Modal>}
    </div>
  );
}

export function RequisitionForm({ items, onDone }: { items: ScanItem[]; onDone?: () => void }) {
  const { t } = useLang();
  const [itemId, setItemId] = useState(0);
  const [qty, setQty] = useState("1");
  const [note, setNote] = useState("");
  const [bookingCode, setBookingCode] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!itemId || !(Number(qty) > 0)) return toast(t("Choose an item and quantity", "请选择物品和数量"), "err");
    setBusy(true);
    const r = await post("/api/inventory", { action: "request", itemId, qty: Number(qty), note, bookingCode });
    setBusy(false);
    if (!r.ok) return toast(r.error, "err");
    toast(t("Requisition sent for manager approval", "领料申请已提交，等待店长审批"), "ok");
    setItemId(0); setQty("1"); setNote(""); setBookingCode(""); onDone?.();
  };
  return (
    <div className="card p-4 sm:p-5 space-y-3">
      <h3 className="font-display text-2xl flex items-center gap-2"><Hand size={19} className="text-gold" />{t("Request materials", "申请领料")}</h3>
      <p className="text-xs text-stone-500">{t("A request does not change stock until a manager approves it.", "申请不会立即扣库存，需店长批准后才出库。")}</p>
      <select aria-label="Item to request" className="input" value={itemId} onChange={(e) => setItemId(Number(e.target.value))}><option value={0}>{t("Choose an item…", "选择物品…")}</option>{items.map((i) => <option key={i.id} value={i.id}>{i.name} · {i.stock} {i.unit}</option>)}</select>
      <div className="grid grid-cols-2 gap-2"><input aria-label="Quantity" className="input" type="number" min="0.01" step="0.01" value={qty} onChange={(e) => setQty(e.target.value)} placeholder={t("Qty", "数量")} /><input aria-label="Booking code" className="input" value={bookingCode} onChange={(e) => setBookingCode(e.target.value)} placeholder={t("Booking code", "订单号")} /></div>
      <input aria-label="Purpose" className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("Purpose / treatment", "用途 / 服务项目")} />
      <button disabled={busy} onClick={submit} className="btn btn-dark w-full"><PackageCheck size={15} />{busy ? "…" : t("Send requisition", "提交领料申请")}</button>
    </div>
  );
}

export function RequisitionList({ requests, review = false, onDone }: { requests: Requisition[]; review?: boolean; onDone?: () => void }) {
  const { t } = useLang();
  const [busy, setBusy] = useState(0);
  const decide = async (id: number, decision: "approve" | "reject") => {
    setBusy(id);
    const r = await post("/api/inventory", { action: "request.review", id, decision });
    setBusy(0);
    if (!r.ok) return toast(r.error, "err");
    toast(decision === "approve" ? t("Approved and stock deducted", "已批准并扣减库存") : t("Request rejected", "已拒绝申请"), "ok");
    onDone?.();
  };
  return (
    <div className="card overflow-hidden">
      <div className="p-4 sm:p-5 border-b hairline"><h3 className="font-display text-2xl flex items-center gap-2"><Clock3 size={19} className="text-gold" />{review ? t("Requisitions to review", "待审批领料") : t("My requisitions", "我的领料申请")}</h3></div>
      <div className="divide-y divide-gold/10">
        {requests.map((r) => <div key={r.id} className="p-4 flex flex-wrap items-center gap-3">
          {review ? <Avatar src={r.avatar} name={r.requester} size={36} /> : <span className={`h-9 w-9 rounded-full grid place-items-center ${r.status === "approved" ? "bg-emerald-50 text-emerald-600" : r.status === "rejected" ? "bg-rose/10 text-rose" : "bg-amber-50 text-amber-600"}`}>{r.status === "approved" ? <CheckCircle2 size={16} /> : r.status === "rejected" ? <XCircle size={16} /> : <Clock3 size={16} />}</span>}
          <div className="flex-1 min-w-[170px]"><div className="text-sm font-medium">{r.item} <span className="text-stone-400">× {r.qty}</span></div><div className="text-[11px] text-stone-500">{review ? `${r.requester} · ` : ""}{r.warehouse || ""} · {fmtDate(r.createdAt)}{r.bookingCode ? ` · ${r.bookingCode}` : ""}</div>{r.note && <div className="text-xs text-stone-500 mt-0.5">{r.note}</div>}</div>
          <span className={`chip ${r.status === "approved" ? "bg-emerald-50 text-emerald-700" : r.status === "rejected" ? "bg-rose/10 text-rose" : "bg-amber-50 text-amber-700"}`}>{r.status === "approved" ? t("Approved", "已批准") : r.status === "rejected" ? t("Rejected", "已拒绝") : t("Pending", "待审批")}</span>
          {review && r.status === "pending" && <div className="flex gap-1.5"><button disabled={busy === r.id} onClick={() => decide(r.id, "approve")} className="btn btn-gold btn-sm"><Check size={12} />{t("Approve", "批准")}</button><button disabled={busy === r.id} onClick={() => decide(r.id, "reject")} className="btn btn-outline btn-sm"><XCircle size={12} />{t("Reject", "拒绝")}</button></div>}
        </div>)}
        {!requests.length && <Empty text={t("No requisitions", "暂无领料申请")} />}
      </div>
    </div>
  );
}
