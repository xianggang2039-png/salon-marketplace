import { lp } from "@/lib/lang";
import { redirect } from "next/navigation";
import { and, desc, eq, gte, inArray, isNull, notInArray, or } from "drizzle-orm";
import { db } from "@/db";
import { bookings, bookingItems, users, attendance, inventoryItems, warehouses, stockMovements, partners } from "@/db/schema";
import { getUser, publicUser } from "@/lib/auth";
import { syncAutoShift, openShift } from "@/lib/shift";
import StaffClient from "./StaffClient";
import { loadStockRequests } from "@/lib/inventory";

export const dynamic = "force-dynamic";

export default async function StaffPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  let u = await getUser();
  if (!u) redirect(await lp("/login"));
  if (u.role !== "staff" && u.role !== "partner") redirect(await lp(u.role === "admin" ? "/admin" : "/account"));
  await syncAutoShift(u);
  u = (await getUser())!;
  const sp = await searchParams;
  const tab = ["today", "earnings", "attendance", "stock", "radio", "messages", "profile"].includes(sp.tab || "") ? (sp.tab as string) : "today";
  const shift = await openShift(u.id);
  const pid = u.partnerId || -1;
  const [partner] = await db.select().from(partners).where(eq(partners.id, pid));

  const mine = await db.select().from(bookings).where(and(eq(bookings.staffId, u.id), notInArray(bookings.status, ["completed", "cancelled"]))).orderBy(bookings.date, bookings.time);
  const open = await db.select().from(bookings).where(and(eq(bookings.partnerId, pid), isNull(bookings.staffId), inArray(bookings.status, ["pending", "confirmed"]))).orderBy(bookings.date, bookings.time);
  const since = new Date(Date.now() - 60 * 86400000);
  const done = await db.select().from(bookings).where(and(eq(bookings.staffId, u.id), eq(bookings.status, "completed"), gte(bookings.completedAt, since))).orderBy(desc(bookings.completedAt));
  const all = [...mine, ...open, ...done];
  const ids = all.map((b) => b.id);
  const items = ids.length ? await db.select().from(bookingItems).where(inArray(bookingItems.bookingId, ids)) : [];
  const cIds = Array.from(new Set(all.map((b) => b.customerId)));
  const custs = cIds.length ? await db.select({ id: users.id, name: users.name, phone: users.phone, avatar: users.avatar, notes: users.notes, tier: users.tier }).from(users).where(inArray(users.id, cIds)) : [];
  const att = await db.select().from(attendance).where(eq(attendance.userId, u.id)).orderBy(desc(attendance.clockIn)).limit(40);
  const whs = await db.select().from(warehouses).where(or(isNull(warehouses.partnerId), eq(warehouses.partnerId, pid)));
  const inv = whs.length ? await db.select().from(inventoryItems).where(inArray(inventoryItems.warehouseId, whs.map((w) => w.id))) : [];
  const moves = await db.select().from(stockMovements).where(or(eq(stockMovements.userId, u.id), eq(stockMovements.method, "requisition"))).orderBy(desc(stockMovements.createdAt)).limit(250);
  const requests = await loadStockRequests({ userId: u.id });
  const withData = (b: typeof all[number]) => ({ ...b, items: items.filter((i) => i.bookingId === b.id), customer: custs.find((c) => c.id === b.customerId) || null });

  return (
    <StaffClient
      tab={tab}
      user={publicUser(u)}
      partnerName={partner?.name || ""}
      shift={shift ? { clockIn: shift.clockIn.toISOString(), auto: shift.auto } : null}
      mine={mine.map(withData)}
      open={open.map(withData)}
      done={done.map(withData)}
      attendance={att.map((a) => ({ id: a.id, clockIn: a.clockIn.toISOString(), clockOut: a.clockOut?.toISOString() || null, auto: a.auto }))}
      inventory={inv.map((i) => ({ ...i, warehouse: whs.find((w) => w.id === i.warehouseId)?.name || "" }))}
      warehouses={whs.map((w) => ({ id: w.id, name: w.name }))}
      requests={requests}
      moves={moves.map((m) => ({ ...m, item: inv.find((i) => i.id === m.itemId)?.name || "", sku: inv.find((i) => i.id === m.itemId)?.sku || "", userName: m.userId === u.id ? u.name : "Manager", warehouse: whs.find((w) => w.id === inv.find((i) => i.id === m.itemId)?.warehouseId)?.name || "" }))}
    />
  );
}
