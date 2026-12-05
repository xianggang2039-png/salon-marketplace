import { and, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { bookings, bookingItems, users, partners } from "@/db/schema";
import { r2 } from "./utils";

export async function loadBookings(partnerId: number | null, limit = 400) {
  const rows = await db.select().from(bookings).where(partnerId ? eq(bookings.partnerId, partnerId) : sql`true`).orderBy(desc(bookings.date), desc(bookings.time)).limit(limit);
  const ids = rows.map((r) => r.id);
  const items = ids.length ? await db.select().from(bookingItems).where(inArray(bookingItems.bookingId, ids)) : [];
  const uIds = Array.from(new Set(rows.flatMap((r) => [r.customerId, r.staffId || 0]).filter(Boolean)));
  const us = uIds.length ? await db.select({ id: users.id, name: users.name, phone: users.phone }).from(users).where(inArray(users.id, uIds)) : [];
  const ps = await db.select({ id: partners.id, name: partners.name }).from(partners);
  return rows.map((b) => ({
    ...b,
    items: items.filter((i) => i.bookingId === b.id),
    customerName: us.find((u) => u.id === b.customerId)?.name || "",
    customerPhone: us.find((u) => u.id === b.customerId)?.phone || "",
    staffName: us.find((u) => u.id === b.staffId)?.name || "",
    partnerName: ps.find((p) => p.id === b.partnerId)?.name || "",
  }));
}

export async function loadDone(partnerId: number | null, days = 60) {
  const since = new Date(Date.now() - days * 86400000);
  const rows = await db.select().from(bookings).where(and(eq(bookings.status, "completed"), gte(bookings.completedAt, since), partnerId ? eq(bookings.partnerId, partnerId) : sql`true`));
  const ids = rows.map((r) => r.id);
  const cnt = ids.length ? await db.select({ b: bookingItems.bookingId, n: sql<number>`count(*)::int`, }).from(bookingItems).where(inArray(bookingItems.bookingId, ids)).groupBy(bookingItems.bookingId) : [];
  return rows.map((b) => ({
    id: b.id, code: b.code, date: new Date(b.completedAt!.getTime() + 4 * 3600000).toISOString().slice(0, 10), partnerId: b.partnerId, staffId: b.staffId, customerId: b.customerId,
    type: b.type, paymentMethod: b.paymentMethod, base: r2(b.subtotal + b.homeFee - b.discount), total: b.total, platformFee: b.platformFee, partnerNet: b.partnerNet,
    staffCommission: b.staffCommission, cashCollected: b.cashCollected, settled: b.settled, items: cnt.find((c) => c.b === b.id)?.n || 0,
  }));
}
export type DoneRow = Awaited<ReturnType<typeof loadDone>>[number];

export async function topServices(partnerId: number | null) {
  return db.select({ name: bookingItems.name, n: sql<number>`count(*)::int`, rev: sql<number>`sum(${bookingItems.price})` })
    .from(bookingItems).innerJoin(bookings, eq(bookings.id, bookingItems.bookingId))
    .where(and(eq(bookings.status, "completed"), partnerId ? eq(bookings.partnerId, partnerId) : sql`true`))
    .groupBy(bookingItems.name).orderBy(desc(sql`count(*)`)).limit(8);
}
