import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { bookings, bookingItems, partners, users, coupons, memberCards, cardTx } from "@/db/schema";
import { getUser } from "@/lib/auth";
import { quote } from "@/lib/pricing";
import { genCode } from "@/lib/booking";
import { adminIds, notify } from "@/lib/notify";

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const user = await getUser();
  const q = await quote({ serviceIds: b.serviceIds || [], type: b.type, couponCode: b.couponCode, cardId: b.cardId, userId: user?.id });
  if (b.action === "quote") return Response.json({ ok: true, quote: q });

  if (!user) return Response.json({ ok: false, error: "Please sign in to complete your booking" });
  if (!q.items.length) return Response.json({ ok: false, error: "Select at least one service" });
  const [p] = await db.select().from(partners).where(eq(partners.id, Number(b.partnerId)));
  if (!p || p.status !== "approved") return Response.json({ ok: false, error: "Please choose a salon or artist" });
  if (b.type === "home" && !p.offersHome) return Response.json({ ok: false, error: "This partner does not offer home service" });
  if (b.type === "store" && !p.offersStore) return Response.json({ ok: false, error: "This partner only offers home service" });
  if (b.type === "home" && q.items.some((i) => !i.home)) return Response.json({ ok: false, error: "Some services are salon-only" });
  if (b.type === "home" && !String(b.address || "").trim()) return Response.json({ ok: false, error: "Please enter your address" });
  if (!b.date || !b.time) return Response.json({ ok: false, error: "Choose a date and time" });
  let staffId: number | null = b.staffId ? Number(b.staffId) : null;
  if (staffId) {
    const [s] = await db.select().from(users).where(eq(users.id, staffId));
    if (!s || s.partnerId !== p.id) staffId = null;
  }
  const method = b.paymentMethod === "apple" ? "card" : ["card", "cash", "salon", "wallet"].includes(b.paymentMethod) ? b.paymentMethod : "cash";
  const paid = method === "card" || q.due <= 0;
  const code = genCode();
  const [bk] = await db.insert(bookings).values({
    code, customerId: user.id, partnerId: p.id, staffId, type: b.type === "home" ? "home" : "store",
    status: staffId ? "assigned" : "pending", date: String(b.date), time: String(b.time),
    address: b.type === "home" ? String(b.address) : p.address, area: b.type === "home" ? String(b.area || "") : p.area,
    notes: String(b.notes || ""), subtotal: q.subtotal, homeFee: q.homeFee, discount: q.discount, vat: q.vat, total: q.total,
    cardPaid: q.cardPaid, paymentMethod: q.due <= 0 ? "wallet" : method, paid, couponCode: q.couponCode, cardId: q.cardPaid > 0 ? Number(b.cardId) : null,
    commissionRate: p.commissionRate,
  }).returning();
  await db.insert(bookingItems).values(q.items.map((i) => ({ bookingId: bk.id, serviceId: i.id, name: i.nameEn, nameZh: i.nameZh, price: i.price, duration: i.duration })));

  if (q.couponOk) {
    const [c] = await db.select().from(coupons).where(eq(coupons.code, q.couponCode));
    if (c && !c.reusable) await db.update(coupons).set({ status: "used", usedAt: new Date(), usedBy: user.id, bookingCode: code }).where(eq(coupons.id, c.id));
  }
  if (q.cardPaid > 0 && b.cardId) {
    const [card] = await db.select().from(memberCards).where(and(eq(memberCards.id, Number(b.cardId)), eq(memberCards.userId, user.id)));
    if (card?.type === "value") {
      await db.update(memberCards).set({ balance: sql`${memberCards.balance} - ${q.cardPaid}` }).where(eq(memberCards.id, card.id));
      await db.insert(cardTx).values({ cardId: card.id, type: "consume", amount: -q.cardPaid, note: `Booking ${code}`, operatorId: user.id });
    } else if (card) {
      await db.update(memberCards).set({ sessions: sql`${memberCards.sessions} - 1` }).where(eq(memberCards.id, card.id));
      await db.insert(cardTx).values({ cardId: card.id, type: "consume", sessions: -1, note: `Booking ${code}`, operatorId: user.id });
    }
  }

  const label = `${q.items.map((i) => i.nameEn).join(" + ")} · ${b.date} ${b.time}`;
  await notify([user.id], `Booking ${code} received 💐`, label, "/account?tab=bookings");
  const targets = [p.ownerId || 0, ...(await adminIds())];
  if (staffId) targets.push(staffId);
  else {
    const onDuty = await db.select({ id: users.id }).from(users).where(and(eq(users.partnerId, p.id), eq(users.role, "staff"), eq(users.onDuty, true)));
    targets.push(...onDuty.map((x) => x.id));
  }
  await notify(targets, b.type === "home" ? `🏠 New HOME job ${code}` : `New salon booking ${code}`, `${label} · ${b.type === "home" ? b.area || "" : p.name}`, "/staff");
  return Response.json({ ok: true, code, id: bk.id });
}
