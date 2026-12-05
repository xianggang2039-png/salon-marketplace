import { and, desc, eq, ilike, or } from "drizzle-orm";
import QRCode from "qrcode";
import { db } from "@/db";
import { inventoryItems, stockMovements, stockRequests } from "@/db/schema";
import { getAuth, type User } from "@/lib/auth";
import { cleanCode, lowStockAlert, newSku, warehouseForUser } from "@/lib/inventory";
import { r2 } from "@/lib/utils";

const ok = (x: Record<string, unknown> = {}) => Response.json({ ok: true, ...x });
const fail = (error: string, status = 400) => Response.json({ ok: false, error }, { status });
const number = (v: unknown, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };

async function actor() {
  const { user } = await getAuth();
  return user && ["admin", "partner", "staff"].includes(user.role) ? user : null;
}

async function findItem(u: User, code: string, warehouseId?: number) {
  const c = cleanCode(code);
  if (!c) return { item: null, matches: [] as (typeof inventoryItems.$inferSelect)[] };
  const condition = or(ilike(inventoryItems.sku, c), ilike(inventoryItems.name, `%${c}%`));
  const rows = await db.select().from(inventoryItems).where(condition).orderBy(inventoryItems.id).limit(12);
  const allowed: (typeof inventoryItems.$inferSelect)[] = [];
  for (const item of rows) {
    if (warehouseId && item.warehouseId !== warehouseId) continue;
    if (await warehouseForUser(u, item.warehouseId)) allowed.push(item);
  }
  return { item: allowed.find((x) => x.sku.toUpperCase() === c) || (allowed.length === 1 ? allowed[0] : null), matches: allowed };
}

async function move(u: User, b: Record<string, unknown>) {
  const type = b.type === "in" ? "in" : "out";
  const qty = number(b.qty);
  if (!(qty > 0) || qty > 100000) return { error: "Quantity must be greater than zero" };
  let item = b.itemId ? (await db.select().from(inventoryItems).where(eq(inventoryItems.id, number(b.itemId))))[0] : null;
  if (item && !(await warehouseForUser(u, item.warehouseId))) return { error: "No access to this warehouse" };
  let createdSku = "";
  if (!item) {
    const found = await findItem(u, String(b.code || ""), b.warehouseId ? number(b.warehouseId) : undefined);
    item = found.item;
    if (!item && found.matches.length > 1) return { error: "More than one item matches — choose the exact item" };
  }
  if (!item) {
    if (b.create !== true) return { error: "No matching item. Enable ‘create new code’ for an unlabelled product." };
    const warehouseId = number(b.warehouseId);
    const wh = await warehouseForUser(u, warehouseId);
    if (!wh) return { error: "Choose a warehouse you can access" };
    createdSku = cleanCode(b.code) || newSku();
    // A scanned code that is already used elsewhere must not silently create a duplicate SKU.
    const [dupe] = await db.select({ id: inventoryItems.id }).from(inventoryItems).where(eq(inventoryItems.sku, createdSku));
    if (dupe) createdSku = newSku();
    const name = String(b.name || "Unlabelled product").trim().slice(0, 160) || "Unlabelled product";
    const [created] = await db.insert(inventoryItems).values({
      warehouseId, sku: createdSku, name, category: String(b.category || "Scanned items").slice(0, 60), unit: String(b.unit || "pcs").slice(0, 20),
      stock: 0, minStock: number(b.minStock, 5), cost: number(b.cost), image: String(b.photo || "").slice(0, 500000),
    }).returning();
    item = created;
  }
  if (!item) return { error: "Item not found" };
  const next = type === "in" ? item.stock + qty : item.stock - qty;
  if (next < 0) return { error: `Insufficient stock: only ${item.stock} ${item.unit} available` };
  const evidence = String(b.photo || "").slice(0, 500000);
  const [updated] = await db.update(inventoryItems).set({ stock: r2(next) }).where(eq(inventoryItems.id, item.id)).returning();
  const method = ["manual", "scan", "photo", "requisition"].includes(String(b.method)) ? String(b.method) : "manual";
  const [movement] = await db.insert(stockMovements).values({
    itemId: item.id, type, qty, note: String(b.note || "").slice(0, 300), userId: u.id,
    bookingCode: String(b.bookingCode || "").slice(0, 60), method, evidence,
  }).returning();
  if (updated.stock <= updated.minStock) await lowStockAlert(updated.id, u.id);
  return { item: updated, movement, createdSku };
}

export async function POST(req: Request) {
  const u = await actor();
  if (!u) return fail("Please sign in to manage stock", 401);
  const b = await req.json().catch(() => ({})) as Record<string, unknown>;
  try {
    if (b.action === "lookup") {
      const { item, matches } = await findItem(u, String(b.code || b.name || ""), b.warehouseId ? number(b.warehouseId) : undefined);
      return ok({ item, matches });
    }
    if (b.action === "label") {
      const code = cleanCode(b.code);
      if (!code) return fail("A code is required");
      const dataUrl = await QRCode.toDataURL(`LUMIERE:${code}`, { width: 360, margin: 1, errorCorrectionLevel: "M" });
      return ok({ code, dataUrl });
    }
    if (b.action === "move") {
      const result = await move(u, b);
      if (result.error) return fail(result.error);
      return ok(result);
    }
    if (b.action === "request") {
      const itemId = number(b.itemId);
      const [item] = await db.select().from(inventoryItems).where(eq(inventoryItems.id, itemId));
      if (!item || !(await warehouseForUser(u, item.warehouseId))) return fail("Item not found or no access");
      const qty = number(b.qty);
      if (!(qty > 0)) return fail("Quantity must be greater than zero");
      const [request] = await db.insert(stockRequests).values({ itemId, userId: u.id, qty, note: String(b.note || "").slice(0, 300), bookingCode: String(b.bookingCode || "").slice(0, 60) }).returning();
      return ok({ request });
    }
    if (b.action === "request.review") {
      if (u.role === "staff") return fail("Only a manager can approve requisitions", 403);
      const [request] = await db.select().from(stockRequests).where(eq(stockRequests.id, number(b.id)));
      if (!request || request.status !== "pending") return fail("Request not found or already reviewed");
      const [item] = await db.select().from(inventoryItems).where(eq(inventoryItems.id, request.itemId));
      if (!item || !(await warehouseForUser(u, item.warehouseId))) return fail("No access to this warehouse", 403);
      if (b.decision === "reject") {
        await db.update(stockRequests).set({ status: "rejected", reviewedBy: u.id, reviewedAt: new Date() }).where(eq(stockRequests.id, request.id));
        return ok();
      }
      const result = await move(u, { itemId: item.id, type: "out", qty: request.qty, note: `Requisition #${request.id}${request.note ? ` · ${request.note}` : ""}`, bookingCode: request.bookingCode, method: "requisition" });
      if (result.error) return fail(result.error);
      await db.update(stockRequests).set({ status: "approved", reviewedBy: u.id, reviewedAt: new Date() }).where(eq(stockRequests.id, request.id));
      return ok(result);
    }
    if (b.action === "requests") {
      const rows = await db.select().from(stockRequests).where(and(eq(stockRequests.userId, u.id))).orderBy(desc(stockRequests.createdAt)).limit(100);
      return ok({ requests: rows });
    }
    return fail("Unknown action");
  } catch (e) {
    return fail((e as Error).message || "Inventory error", 500);
  }
}
