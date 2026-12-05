import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { bookings, users, memberCards, cardTx, partners } from "@/db/schema";
import { checkPw, getUser, hashPw } from "@/lib/auth";
import { adminIds, notify } from "@/lib/notify";

export async function POST(req: Request) {
  const u = await getUser();
  if (!u) return Response.json({ ok: false, error: "Not signed in" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  try {
    switch (b.action) {
      case "profile": {
        const set: Partial<typeof users.$inferInsert> = {};
        for (const k of ["name", "phone", "address", "area", "birthday", "avatar", "bio"] as const) if (typeof b[k] === "string") set[k] = b[k];
        await db.update(users).set(set).where(eq(users.id, u.id));
        return Response.json({ ok: true });
      }
      case "password": {
        if (!checkPw(String(b.old || ""), u.passwordHash)) return Response.json({ ok: false, error: "Current password incorrect" });
        if (String(b.password || "").length < 6) return Response.json({ ok: false, error: "Password must be 6+ characters" });
        await db.update(users).set({ passwordHash: hashPw(b.password) }).where(eq(users.id, u.id));
        return Response.json({ ok: true });
      }
      case "cancel": {
        const [bk] = await db.select().from(bookings).where(and(eq(bookings.id, Number(b.id)), eq(bookings.customerId, u.id)));
        if (!bk || !["pending", "confirmed", "assigned"].includes(bk.status)) return Response.json({ ok: false, error: "This booking can no longer be cancelled" });
        await db.update(bookings).set({ status: "cancelled" }).where(eq(bookings.id, bk.id));
        if (bk.cardId && bk.cardPaid > 0) {
          const [card] = await db.select().from(memberCards).where(eq(memberCards.id, bk.cardId));
          if (card?.type === "value") await db.update(memberCards).set({ balance: sql`${memberCards.balance} + ${bk.cardPaid}` }).where(eq(memberCards.id, card.id));
          else if (card) await db.update(memberCards).set({ sessions: sql`${memberCards.sessions} + 1` }).where(eq(memberCards.id, card.id));
          if (card) await db.insert(cardTx).values({ cardId: card.id, type: "refund", amount: card.type === "value" ? bk.cardPaid : 0, sessions: card.type === "value" ? 0 : 1, note: `Cancelled ${bk.code}` });
        }
        const [p] = await db.select().from(partners).where(eq(partners.id, bk.partnerId));
        await notify([...(await adminIds()), p?.ownerId || 0, bk.staffId || 0], `Booking ${bk.code} cancelled`, `Cancelled by ${u.name}`, "/staff");
        return Response.json({ ok: true });
      }
      case "rate": {
        await db.update(bookings).set({ rating: Math.max(1, Math.min(5, Number(b.rating) || 5)), review: String(b.review || "") }).where(and(eq(bookings.id, Number(b.id)), eq(bookings.customerId, u.id)));
        return Response.json({ ok: true });
      }
    }
    return Response.json({ ok: false, error: "Unknown action" });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message });
  }
}
