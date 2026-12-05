import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { messages, notifications } from "@/db/schema";
import { getUser } from "@/lib/auth";
import { syncAutoShift } from "@/lib/shift";
import { adminIds } from "@/lib/notify";

export const dynamic = "force-dynamic";

export async function GET() {
  const u = await getUser();
  if (!u) return Response.json({ ok: false, items: [], unread: 0, msgUnread: 0 });
  await syncAutoShift(u).catch(() => {});
  const items = await db.select().from(notifications).where(eq(notifications.userId, u.id)).orderBy(desc(notifications.id)).limit(25);
  const [{ c }] = await db.select({ c: sql<number>`count(*)::int` }).from(notifications).where(and(eq(notifications.userId, u.id), isNull(notifications.readAt)));
  const me = u.role === "admin" ? await adminIds() : [u.id];
  const [{ m }] = await db.select({ m: sql<number>`count(*)::int` }).from(messages).where(and(inArray(messages.recipientId, me), isNull(messages.readAt)));
  return Response.json({ ok: true, items, unread: c, msgUnread: m });
}

export async function POST(req: Request) {
  const u = await getUser();
  if (!u) return Response.json({ ok: false }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (b.id) await db.update(notifications).set({ readAt: new Date() }).where(and(eq(notifications.id, Number(b.id)), eq(notifications.userId, u.id)));
  else await db.update(notifications).set({ readAt: new Date() }).where(and(eq(notifications.userId, u.id), isNull(notifications.readAt)));
  return Response.json({ ok: true });
}
