import { lp } from "@/lib/lang";
import { redirect } from "next/navigation";
import { and, desc, eq, inArray, isNull, or } from "drizzle-orm";
import { db } from "@/db";
import { bookings, bookingItems, partners, users, memberCards, cardTx, coupons } from "@/db/schema";
import { getUser, publicUser } from "@/lib/auth";
import AccountClient from "./AccountClient";

export const dynamic = "force-dynamic";

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const u = await getUser();
  if (!u) redirect(await lp("/login"));
  const sp = await searchParams;
  const tab = ["overview", "bookings", "wallet", "messages", "profile"].includes(sp.tab || "") ? (sp.tab as string) : "overview";
  const bks = await db.select().from(bookings).where(eq(bookings.customerId, u.id)).orderBy(desc(bookings.date), desc(bookings.time)).limit(100);
  const ids = bks.map((b) => b.id);
  const items = ids.length ? await db.select().from(bookingItems).where(inArray(bookingItems.bookingId, ids)) : [];
  const pIds = Array.from(new Set(bks.map((b) => b.partnerId)));
  const sIds = Array.from(new Set(bks.map((b) => b.staffId).filter((x): x is number => !!x)));
  const ps = pIds.length ? await db.select({ id: partners.id, name: partners.name, phone: partners.phone }).from(partners).where(inArray(partners.id, pIds)) : [];
  const ss = sIds.length ? await db.select({ id: users.id, name: users.name, avatar: users.avatar, phone: users.phone, title: users.title }).from(users).where(inArray(users.id, sIds)) : [];
  const cards = await db.select().from(memberCards).where(eq(memberCards.userId, u.id));
  const txs = cards.length ? await db.select().from(cardTx).where(inArray(cardTx.cardId, cards.map((c) => c.id))).orderBy(desc(cardTx.createdAt)) : [];
  const cps = await db.select().from(coupons).where(or(eq(coupons.userId, u.id), and(isNull(coupons.userId), eq(coupons.reusable, true), eq(coupons.status, "active")))).orderBy(desc(coupons.createdAt));
  return (
    <AccountClient
      tab={tab}
      user={publicUser(u)}
      bookings={bks.map((b) => ({ ...b, items: items.filter((i) => i.bookingId === b.id), partner: ps.find((p) => p.id === b.partnerId) || null, staff: ss.find((s) => s.id === b.staffId) || null }))}
      cards={cards.map((c) => ({ ...c, tx: txs.filter((t) => t.cardId === c.id) }))}
      coupons={cps}
    />
  );
}
