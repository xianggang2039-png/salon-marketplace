"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, ArrowDownToLine, ArrowUpFromLine, SlidersHorizontal, AlertTriangle, Warehouse, ArrowRightLeft } from "lucide-react";
import { useLang } from "../LangProvider";
import { Modal, Stat, Empty } from "../ui";
import { aed, fmtDate, r2 } from "@/lib/utils";
import { useAct, type ItemRow, type WarehouseRow, type MoveRow, type PartnerRow, type UserRow } from "./common";
import StockScanner from "../StockScanner";
import { MovementLog, RequisitionList, type Requisition } from "../StockRecords";

export default function InventoryPanel({ warehouses, items, moves, partners, users, isAdmin, requests = [] }: { warehouses: WarehouseRow[]; items: ItemRow[]; moves: MoveRow[]; partners: PartnerRow[]; users: Pick<UserRow, "id" | "name">[]; isAdmin: boolean; requests?: Requisition[] }) {
  const { t } = useLang();
  const { act, busy } = useAct();
  const router = useRouter();
  const [wh, setWh] = useState<number>(0);
  const [move, setMove] = useState<{ item: ItemRow; type: string; qty: string; note: string; toWarehouseId: string } | null>(null);
  const [edit, setEdit] = useState<Partial<ItemRow> & { stock?: number } | null>(null);
  const [newWh, setNewWh] = useState<{ name: string; location: string; partnerId: string } | null>(null);
  const list = items.filter((i) => !wh || i.warehouseId === wh);
  const low = list.filter((i) => i.stock <= i.minStock);
  const value = r2(list.reduce((s, i) => s + i.stock * i.cost, 0));
  const whName = (id: number) => warehouses.find((w) => w.id === id)?.name || "";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat dark label={t("SKUs", "品项")} value={list.length} />
        <Stat label={t("Stock value", "库存价值")} value={aed(value)} />
        <Stat label={t("Low stock", "低库存")} value={low.length} icon={<AlertTriangle size={16} />} />
        <Stat label={t("Warehouses", "仓库")} value={warehouses.length} icon={<Warehouse size={16} />} />
      </div>
      <StockScanner items={items} warehouses={warehouses} defaultType="in" compact />
      <RequisitionList requests={requests} review onDone={() => router.refresh()} />
      <div className="flex flex-wrap gap-2 items-center">
        <button onClick={() => setWh(0)} className={`chip px-3 py-1.5 ${!wh ? "bg-ink text-white" : "bg-white border border-gold/20"}`}>{t("All warehouses", "全部仓库")}</button>
        {warehouses.map((w) => <button key={w.id} onClick={() => setWh(w.id)} className={`chip px-3 py-1.5 ${wh === w.id ? "bg-ink text-white" : "bg-white border border-gold/20"}`}><Warehouse size={11} />{w.name}</button>)}
        <div className="ml-auto flex gap-2">
          <button onClick={() => setNewWh({ name: "", location: "", partnerId: "" })} className="btn btn-outline btn-sm"><Plus size={13} />{t("Warehouse", "仓库")}</button>
          <button onClick={() => setEdit({ warehouseId: wh || warehouses[0]?.id, name: "", sku: "", category: "General", unit: "pcs", minStock: 5, cost: 0, stock: 0 })} className="btn btn-gold btn-sm"><Plus size={13} />{t("New item", "新增物品")}</button>
        </div>
      </div>
      <div className="card overflow-x-auto">
        <table className="tbl">
          <thead><tr><th>SKU</th><th>{t("Item", "物品")}</th><th>{t("Warehouse", "仓库")}</th><th>{t("Category", "分类")}</th><th>{t("Stock", "库存")}</th><th>{t("Unit cost", "单价")}</th><th>{t("Actions", "操作")}</th></tr></thead>
          <tbody>
            {list.map((i) => (
              <tr key={i.id}>
                <td className="font-mono text-xs">{i.sku}</td>
                <td className="font-medium">{i.name}</td>
                <td className="text-xs">{whName(i.warehouseId)}</td>
                <td className="text-xs">{i.category}</td>
                <td><span className={`font-display text-xl ${i.stock <= i.minStock ? "text-rose" : ""}`}>{i.stock}</span> <span className="text-xs text-stone-400">{i.unit}</span>{i.stock <= i.minStock && <div className="text-[11px] text-rose">⚠ {t("min", "最低")} {i.minStock}</div>}</td>
                <td>{aed(i.cost)}</td>
                <td className="whitespace-nowrap">
                  <button onClick={() => setMove({ item: i, type: "in", qty: "", note: "", toWarehouseId: "" })} className="chip bg-emerald-50 text-emerald-700 mr-1"><ArrowDownToLine size={11} />{t("In", "入库")}</button>
                  <button onClick={() => setMove({ item: i, type: "out", qty: "", note: "", toWarehouseId: "" })} className="chip bg-rose/10 text-rose mr-1"><ArrowUpFromLine size={11} />{t("Out", "出库")}</button>
                  <button onClick={() => setMove({ item: i, type: "adjust", qty: String(i.stock), note: "Stock count", toWarehouseId: "" })} className="chip bg-cream mr-1"><SlidersHorizontal size={11} />{t("Count", "盘点")}</button>
                  <button onClick={() => setEdit({ ...i })} className="chip bg-cream">✎</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <Empty text={t("No items", "暂无物品")} />}
      </div>
      <MovementLog showUser title={t("Stock movements & evidence", "出入库记录与凭证")} moves={moves.filter((m) => !wh || items.find((i) => i.id === m.itemId)?.warehouseId === wh).map((m) => ({ ...m, item: items.find((i) => i.id === m.itemId)?.name || "", sku: items.find((i) => i.id === m.itemId)?.sku || "", userName: users.find((u) => u.id === m.userId)?.name || "", warehouse: whName(items.find((i) => i.id === m.itemId)?.warehouseId || 0) }))} />

      {move && (
        <Modal title={`${move.type === "in" ? t("Stock in", "入库") : move.type === "out" ? t("Stock out", "出库") : t("Stock count", "盘点")} · ${move.item.name}`} onClose={() => setMove(null)}>
          <div className="space-y-4">
            <div className="text-sm text-stone-500">{t("Current", "当前")}: {move.item.stock} {move.item.unit}</div>
            <div><span className="label">{move.type === "adjust" ? t("Counted quantity", "盘点数量") : t("Quantity", "数量")}</span><input type="number" className="input" value={move.qty} onChange={(e) => setMove({ ...move, qty: e.target.value })} /></div>
            {move.type === "out" && <div><span className="label flex items-center gap-1"><ArrowRightLeft size={12} />{t("Transfer to warehouse (optional)", "调拨到仓库（可选）")}</span><select className="input" value={move.toWarehouseId} onChange={(e) => setMove({ ...move, toWarehouseId: e.target.value })}><option value="">—</option>{warehouses.filter((w) => w.id !== move.item.warehouseId).map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></div>}
            <div><span className="label">{t("Note / PO / booking", "备注 / 采购单 / 订单")}</span><input className="input" value={move.note} onChange={(e) => setMove({ ...move, note: e.target.value })} /></div>
            <button disabled={busy} onClick={async () => { const r = await act({ action: "inv.move", itemId: move.item.id, type: move.type, qty: move.qty, note: move.note, toWarehouseId: move.toWarehouseId || undefined }); if (r.ok) setMove(null); }} className="btn btn-gold w-full">{t("Confirm", "确认")}</button>
          </div>
        </Modal>
      )}
      {edit && (
        <Modal title={edit.id ? t("Edit item", "编辑物品") : t("New item", "新增物品")} onClose={() => setEdit(null)}>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><span className="label">{t("Name", "名称")}</span><input className="input" value={edit.name || ""} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></div>
            <div><span className="label">SKU</span><input className="input" value={edit.sku || ""} onChange={(e) => setEdit({ ...edit, sku: e.target.value })} /></div>
            <div><span className="label">{t("Warehouse", "仓库")}</span><select className="input" value={edit.warehouseId} onChange={(e) => setEdit({ ...edit, warehouseId: Number(e.target.value) })}>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></div>
            <div><span className="label">{t("Category", "分类")}</span><input className="input" value={edit.category || ""} onChange={(e) => setEdit({ ...edit, category: e.target.value })} /></div>
            <div><span className="label">{t("Unit", "单位")}</span><input className="input" value={edit.unit || ""} onChange={(e) => setEdit({ ...edit, unit: e.target.value })} /></div>
            <div><span className="label">{t("Min stock alert", "最低库存预警")}</span><input type="number" className="input" value={edit.minStock ?? 5} onChange={(e) => setEdit({ ...edit, minStock: Number(e.target.value) })} /></div>
            <div><span className="label">{t("Unit cost AED", "单价 AED")}</span><input type="number" className="input" value={edit.cost ?? 0} onChange={(e) => setEdit({ ...edit, cost: Number(e.target.value) })} /></div>
            {!edit.id && <div><span className="label">{t("Opening stock", "期初库存")}</span><input type="number" className="input" value={edit.stock ?? 0} onChange={(e) => setEdit({ ...edit, stock: Number(e.target.value) })} /></div>}
          </div>
          <button disabled={busy} onClick={async () => { const r = await act({ action: "inv.save", ...edit }); if (r.ok) setEdit(null); }} className="btn btn-gold w-full mt-4">{t("Save", "保存")}</button>
        </Modal>
      )}
      {newWh && (
        <Modal title={t("New warehouse", "新增仓库")} onClose={() => setNewWh(null)}>
          <div className="space-y-4">
            <div><span className="label">{t("Name", "名称")}</span><input className="input" value={newWh.name} onChange={(e) => setNewWh({ ...newWh, name: e.target.value })} /></div>
            <div><span className="label">{t("Location", "位置")}</span><input className="input" value={newWh.location} onChange={(e) => setNewWh({ ...newWh, location: e.target.value })} /></div>
            {isAdmin && <div><span className="label">{t("Belongs to", "归属")}</span><select className="input" value={newWh.partnerId} onChange={(e) => setNewWh({ ...newWh, partnerId: e.target.value })}><option value="">{t("Platform (central)", "平台（中央仓）")}</option>{partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>}
            <button disabled={busy} onClick={async () => { const r = await act({ action: "warehouse.save", ...newWh }); if (r.ok) setNewWh(null); }} className="btn btn-gold w-full">{t("Create", "创建")}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
