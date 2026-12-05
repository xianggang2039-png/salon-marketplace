import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { bookings, partners, users, bookingItems } from "@/db/schema";
import { getNum, notify } from "./notify";
import { r2 } from "./utils";

export const genCode = (prefix = "LM") =>
  `${prefix}${Date.now().toString(36).toUpperCase().slice(-5)}${Math.floor(Math.random() * 1296).toString(36).toUpperCase().padStart(2, "0")}`;

export function computeSplit(base: number, partnerRate: number, staffRate: number) {
  const platformFee = r2((base * partnerRate) / 100);
  return { platformFee, partnerNet: r2(base - platformFee), staffCommission: r2((base * staffRate) / 100) };
}

export function tierFor(points: number) {
  if (points >= 4000) return "Black";
  if (points >= 1500) return "Platinum";
  if (points >= 500) return "Gold";
  return "Silver";
}

export async function finalizeBooking(bookingId: number, cashCollected?: number) {
  const [b] = await db.select().from(bookings).where(eq(bookings.id, bookingId));
  if (!b) throw new Error("Booking not found");
  if (b.status === "completed") return b;
  const [p] = await db.select().from(partners).where(eq(partners.id, b.partnerId));
  const staff = b.staffId ? (await db.select().from(users).where(eq(users.id, b.staffId)))[0] : null;
  const defStaff = await getNum("staff_commission", 30);
  const base = r2(b.subtotal + b.homeFee - b.discount);
  const rate = p?.commissionRate ?? (await getNum("commission_default", 20));
  const split = computeSplit(base, rate, staff?.commissionRate ?? defStaff);
  const now = new Date();
  await db.update(bookingItems).set({ status: "done", completedAt: now }).where(eq(bookingItems.bookingId, b.id));
  const [nb] = await db
    .update(bookings)
    .set({
      status: "completed",
      completedAt: now,
      paid: true,
      cashCollected: cashCollected ?? b.cashCollected,
      commissionRate: rate,
      ...split,
    })
    .where(eq(bookings.id, b.id))
    .returning();
  const pts = Math.floor(b.total);
  await db.update(users).set({ points: sql`${users.points} + ${pts}` }).where(eq(users.id, b.customerId));
  const [c] = await db.select().from(users).where(eq(users.id, b.customerId));
  if (c) await db.update(users).set({ tier: tierFor(c.points) }).where(eq(users.id, c.id));
  await notify(
    [b.customerId],
    `Booking ${b.code} completed ✨`,
    `Thank you! You earned ${pts} points. We'd love your review.`,
    "/account?tab=bookings"
  );
  return nb;
}
