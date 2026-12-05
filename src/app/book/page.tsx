import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { services, partners, users, memberCards, coupons } from "@/db/schema";
import { getUser } from "@/lib/auth";
import { getNum } from "@/lib/notify";
import BookingWizard from "./BookingWizard";

export const dynamic = "force-dynamic";

export default async function BookPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const u = await getUser();
  const [svcs, ps, team] = await Promise.all([
    db.select().from(services).where(eq(services.active, true)).orderBy(asc(services.sort)),
    db.select().from(partners).where(eq(partners.status, "approved")),
    db.select({ id: users.id, name: users.name, avatar: users.avatar, title: users.title, skills: users.skills, partnerId: users.partnerId, rating: users.rating, onDuty: users.onDuty })
      .from(users).where(and(inArray(users.role, ["staff", "partner"]), eq(users.active, true))),
  ]);
  const cards = u ? await db.select().from(memberCards).where(and(eq(memberCards.userId, u.id), eq(memberCards.status, "active"))) : [];
  const myCoupons = u ? await db.select().from(coupons).where(and(eq(coupons.userId, u.id), eq(coupons.status, "active"))) : [];
  const settings = { homeFee: await getNum("home_fee", 50), freeOver: await getNum("free_home_over", 600), vat: await getNum("vat", 5) };
  return (
    <BookingWizard
      services={svcs}
      partners={ps.map((p) => ({ id: p.id, name: p.name, type: p.type, area: p.area, address: p.address, image: p.image, offersHome: p.offersHome, offersStore: p.offersStore, openTime: p.openTime, closeTime: p.closeTime, rating: p.rating, online: p.online }))}
      team={team.filter((m) => m.skills)}
      user={u ? { id: u.id, name: u.name, address: u.address, area: u.area, phone: u.phone } : null}
      cards={cards.map((c) => ({ id: c.id, name: c.name, type: c.type, balance: c.balance, sessions: c.sessions, code: c.code }))}
      coupons={myCoupons.map((c) => ({ code: c.code, title: c.title }))}
      settings={settings}
      initial={{ type: sp.type === "home" ? "home" : sp.type === "store" ? "store" : "", service: Number(sp.service || 0), services: String(sp.services || "").split(",").map(Number).filter(Boolean), partner: Number(sp.partner || 0), staff: Number(sp.staff || 0), cat: sp.cat || "", date: sp.date || "", time: sp.time || "", step: Number(sp.step || 0), area: sp.area || "", address: sp.address || "", notes: sp.notes || "", coupon: (sp.coupon || "").toUpperCase(), pay: sp.pay || "" }}
    />
  );
}
