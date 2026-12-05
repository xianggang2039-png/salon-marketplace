import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { inventoryItems, stockMovements, stockRequests, users, warehouses } from "@/db/schema";
import type { User } from "./auth";

export const cleanCode = (value: unknown) =>
  String(value || "")
    .trim()
    .replace(/^LUMI[EÈ]RE[:\s-]*/i, "")
    .replace(/^(?:SKU|CODE|BARCODE|ITEM)[:\s#-]*/i, "")
    .trim()
    .toUpperCase()
    .slice(0, 80);

export function newSku() {
  const stamp = Date.now().toString(36).toUpperCase();
  const tail = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `LM-${stamp}-${tail}`;
}

export async function warehouseForUser(u: User, warehouseId: number) {
  const [wh] = await db.select().from(warehouses).where(eq(warehouses.id, warehouseId));
  if (!wh) return null;
  if (u.role === "admin") return wh;
  // staff may receive from the central warehouse and use their own salon's stock;
  // partners are limited to their own stores.
  if (u.role === "staff" && (wh.partnerId === u.partnerId || wh.partnerId === null)) return wh;
  if (u.role === "partner" && wh.partnerId === u.partnerId) return wh;
  return null;
}

export async function accessibleWarehouses(u: User) {
  const all = await db.select().from(warehouses);
  return all.filter((w) => u.role === "admin" || (u.role === "staff" && (w.partnerId === u.partnerId || w.partnerId === null)) || (u.role === "partner" && w.partnerId === u.partnerId));
}

export async function loadStockRequests(opts: { partnerId?: number | null; userId?: number } = {}) {
  const rows = await db
    .select({ r: stockRequests, item: inventoryItems.name, sku: inventoryItems.sku, warehouseId: inventoryItems.warehouseId, requester: users.name, avatar: users.avatar })
    .from(stockRequests)
    .innerJoin(inventoryItems, eq(inventoryItems.id, stockRequests.itemId))
    .innerJoin(users, eq(users.id, stockRequests.userId))
    .orderBy(desc(stockRequests.createdAt))
    .limit(250);
  const whs = await db.select().from(warehouses);
  return rows
    .filter((x) => (opts.userId ? x.r.userId === opts.userId : true))
    .filter((x) => {
      if (opts.partnerId === null || opts.partnerId === undefined) return true;
      const wh = whs.find((w) => w.id === x.warehouseId);
      return wh?.partnerId === opts.partnerId;
    })
    .map((x) => ({ ...x.r, item: x.item, sku: x.sku, requester: x.requester, avatar: x.avatar, warehouse: whs.find((w) => w.id === x.warehouseId)?.name || "" }));
}
export type StockRequestRow = Awaited<ReturnType<typeof loadStockRequests>>[number];

export async function lowStockAlert(itemId: number, userId: number) {
  const [item] = await db.select().from(inventoryItems).where(eq(inventoryItems.id, itemId));
  if (!item || item.stock > item.minStock) return;
  const [wh] = await db.select().from(warehouses).where(eq(warehouses.id, item.warehouseId));
  const { adminIds, notify } = await import("./notify");
  await notify(await adminIds(), `Low stock: ${item.name}`, `${wh?.name || "Warehouse"} · ${item.stock} ${item.unit} left`, "/admin?tab=inventory");
  if (wh?.partnerId) {
    const [owner] = await db.select({ id: users.id }).from(users).where(and(eq(users.partnerId, wh.partnerId), eq(users.role, "partner")));
    if (owner && owner.id !== userId) {
      const { notify: n } = await import("./notify");
      await n([owner.id], `Low stock: ${item.name}`, `${item.stock} ${item.unit} left`, "/partner?tab=inventory");
    }
  }
}

export async function stockSummary(userId: number) {
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(stockMovements).where(eq(stockMovements.userId, userId));
  return n;
}
