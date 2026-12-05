import { and, desc, eq, inArray, isNull, or } from "drizzle-orm";
import { db } from "@/db";
import { messages, users, bookings } from "@/db/schema";
import { getUser, type User } from "@/lib/auth";
import { adminIds, notify } from "@/lib/notify";

type Contact = { id: number; name: string; avatar: string; role: string; phone: string; sub?: string };

async function contactsFor(u: User, admins: number[]): Promise<Contact[]> {
  const platform: Contact = { id: admins[0] || 0, name: "Lumière Concierge", avatar: "", role: "platform", phone: "" };
  const pick = { id: users.id, name: users.name, avatar: users.avatar, role: users.role, phone: users.phone, sub: users.title };
  if (u.role === "admin") return (await db.select(pick).from(users).where(and(eq(users.active, true), inArray(users.role, ["customer", "staff", "partner"])))) as Contact[];
  if (u.role === "partner") {
    const staff = await db.select(pick).from(users).where(and(eq(users.partnerId, u.partnerId || -1), eq(users.role, "staff")));
    const custIds = (await db.select({ id: bookings.customerId }).from(bookings).where(eq(bookings.partnerId, u.partnerId || -1))).map((x) => x.id);
    const custs = custIds.length ? await db.select(pick).from(users).where(inArray(users.id, Array.from(new Set(custIds)))) : [];
    return [platform, ...(staff as Contact[]), ...(custs as Contact[])];
  }
  if (u.role === "staff") {
    const owner = await db.select(pick).from(users).where(and(eq(users.partnerId, u.partnerId || -1), eq(users.role, "partner")));
    const custIds = (await db.select({ id: bookings.customerId }).from(bookings).where(and(eq(bookings.staffId, u.id), inArray(bookings.status, ["assigned", "confirmed", "on_the_way", "arrived", "in_progress"])))).map((x) => x.id);
    const custs = custIds.length ? await db.select(pick).from(users).where(inArray(users.id, Array.from(new Set(custIds)))) : [];
    return [platform, ...(owner as Contact[]), ...(custs as Contact[])];
  }
  const stIds = (await db.select({ id: bookings.staffId }).from(bookings).where(and(eq(bookings.customerId, u.id), inArray(bookings.status, ["assigned", "on_the_way", "arrived", "in_progress"])))).map((x) => x.id).filter((x): x is number => !!x);
  const staff = stIds.length ? await db.select(pick).from(users).where(inArray(users.id, stIds)) : [];
  return [platform, ...(staff as Contact[])];
}

export async function GET(req: Request) {
  const u = await getUser();
  if (!u) return Response.json({ ok: false }, { status: 401 });
  const admins = await adminIds();
  const isAdmin = u.role === "admin";
  const me = isAdmin ? admins : [u.id];
  const url = new URL(req.url);
  const w = Number(url.searchParams.get("with") || 0);

  if (w) {
    const wIsAdmin = admins.includes(w);
    const other = wIsAdmin ? admins : [w];
    const rows = await db.select().from(messages).where(
      or(and(inArray(messages.senderId, me), inArray(messages.recipientId, other)), and(inArray(messages.senderId, other), inArray(messages.recipientId, me)))
    ).orderBy(messages.createdAt).limit(300);
    await db.update(messages).set({ readAt: new Date() }).where(and(inArray(messages.senderId, other), inArray(messages.recipientId, me), isNull(messages.readAt)));
    return Response.json({ ok: true, messages: rows.map((m) => ({ ...m, mine: me.includes(m.senderId) })) });
  }

  const rows = await db.select().from(messages).where(or(inArray(messages.senderId, me), inArray(messages.recipientId, me))).orderBy(desc(messages.createdAt)).limit(1000);
  const conv = new Map<number, { otherId: number; last: string; at: Date; unread: number }>();
  for (const m of rows) {
    const mine = me.includes(m.senderId);
    let other = mine ? m.recipientId : m.senderId;
    if (isAdmin && admins.includes(other)) continue;
    if (!isAdmin && admins.includes(other)) other = admins[0];
    const c = conv.get(other) || { otherId: other, last: m.body, at: m.createdAt, unread: 0 };
    if (!mine && !m.readAt) c.unread++;
    if (!conv.has(other)) conv.set(other, c);
  }
  const ids = Array.from(conv.keys());
  const people = ids.length ? await db.select({ id: users.id, name: users.name, avatar: users.avatar, role: users.role, phone: users.phone }).from(users).where(inArray(users.id, ids)) : [];
  const list = Array.from(conv.values()).map((c) => {
    const p = people.find((x) => x.id === c.otherId);
    const plat = !isAdmin && admins.includes(c.otherId);
    return { ...c, name: plat ? "Lumière Concierge" : p?.name || "User", avatar: plat ? "" : p?.avatar || "", role: plat ? "platform" : p?.role || "", phone: plat ? "" : p?.phone || "" };
  });
  return Response.json({ ok: true, conversations: list, contacts: await contactsFor(u, admins) });
}

export async function POST(req: Request) {
  const u = await getUser();
  if (!u) return Response.json({ ok: false }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const body = String(b.body || "").trim().slice(0, 2000);
  if (!body) return Response.json({ ok: false, error: "Empty message" });
  const admins = await adminIds();
  let to = Number(b.to || 0);
  if (!to || b.to === "platform") to = admins[0];
  const [r] = await db.select().from(users).where(eq(users.id, to));
  if (!r) return Response.json({ ok: false, error: "Recipient not found" });
  await db.insert(messages).values({ senderId: u.id, recipientId: to, body });
  const recipients = admins.includes(to) && u.role !== "admin" ? admins : [to];
  const from = u.role === "admin" ? "Lumière Concierge" : u.name;
  const link = r.role === "admin" ? "/admin?tab=messages" : r.role === "staff" ? "/staff?tab=messages" : r.role === "partner" ? "/partner?tab=messages" : "/account?tab=messages";
  await notify(recipients, `💬 ${from}`, body.slice(0, 120), link);
  return Response.json({ ok: true });
}
