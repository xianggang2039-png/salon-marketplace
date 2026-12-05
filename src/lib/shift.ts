import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { attendance, users } from "@/db/schema";
import type { User } from "./auth";

const nowHM = () => new Date(Date.now() + 4 * 3600000).toISOString().slice(11, 16);

export async function openShift(userId: number) {
  const [a] = await db.select().from(attendance).where(and(eq(attendance.userId, userId), isNull(attendance.clockOut)));
  return a || null;
}

export async function clockIn(userId: number, auto = false) {
  if (await openShift(userId)) return;
  await db.insert(attendance).values({ userId, auto });
  await db.update(users).set({ onDuty: true }).where(eq(users.id, userId));
}

export async function clockOut(userId: number) {
  await db.update(attendance).set({ clockOut: new Date() }).where(and(eq(attendance.userId, userId), isNull(attendance.clockOut)));
  await db.update(users).set({ onDuty: false }).where(eq(users.id, userId));
}

/** Fixed-schedule staff are clocked in / out automatically based on their configured hours (Dubai time). */
export async function syncAutoShift(u: User) {
  if (!u.autoShift || (u.role !== "staff" && u.role !== "partner")) return;
  const t = nowHM();
  const inside = t >= u.workStart && t < u.workEnd;
  const open = await openShift(u.id);
  if (inside && !open) await clockIn(u.id, true);
  if (!inside && open) await clockOut(u.id);
}
