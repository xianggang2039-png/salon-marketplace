import { lp } from "@/lib/lang";
import { redirect } from "next/navigation";
import { asc, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { users, partners, services, banners, warehouses, inventoryItems, stockMovements, memberCards, cardTx, coupons, settings, bookings } from "@/db/schema";
import { getUser, publicUser } from "@/lib/auth";
import { loadBookings, loadDone, topServices } from "@/lib/manageData";
import { loadStockRequests } from "@/lib/inventory";
import AdminClient from "./AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string; with?: string }> }) {
  const u = await getUser();
  if (!u) redirect(await lp("/login"));
  if (u.role !== "admin") redirect(await lp(u.role === "partner" ? "/partner" : u.role === "staff" ? "/staff" : "/account"));
  const sp = await searchParams;
  const TABS = ["dashboard", "bookings", "customers", "staff", "partners", "services", "banners", "inventory", "cards", "coupons", "redeem", "reports", "radio", "messages", "broadcast", "settings"];
  const tab = TABS.includes(sp.tab || "") ? (sp.tab as string) : "dashboard";
  const withId = sp.with;

  const allUsers = (await db.select().from(users).orderBy(desc(users.createdAt))).map(publicUser);
  const ps = await db.select().from(partners).orderBy(asc(partners.id));
  const staff = allUsers.filter((x) => x.role === "staff" || (x.role === "partner" && x.skills));
  const customers = allUsers.filter((x) => x.role === "customer");
  const data: Record<string, unknown> = {};

  if (tab === "dashboard") {
    data.done = await loadDone(null, 45);
    data.recent = await loadBookings(null, 60);
    data.top = await topServices(null);
    data.lowStock = (await db.select().from(inventoryItems)).filter((i) => i.stock <= i.minStock);
  }
  if (tab === "bookings") data.bookings = await loadBookings(null, 500);
  if (tab === "customers" || tab === "staff") {
    const agg = await db.select({ c: bookings.customerId, s: bookings.staffId, n: sql<number>`count(*)::int`, spend: sql<number>`sum(${bookings.total})`, com: sql<number>`sum(${bookings.staffCommission})` })
      .from(bookings).where(eq(bookings.status, "completed")).groupBy(bookings.customerId, bookings.staffId);
    const st: Record<number, { n: number; spend: number; com: number }> = {};
    for (const a of agg) {
      const key = tab === "customers" ? a.c : a.s || 0;
      st[key] = st[key] || { n: 0, spend: 0, com: 0 };
      st[key].n += a.n; st[key].spend += Number(a.spend || 0); st[key].com += Number(a.com || 0);
    }
    data.stats = st;
  }
  if (tab === "partners") {
    const agg = await db.select({ p: bookings.partnerId, n: sql<number>`count(*)::int`, gross: sql<number>`sum(${bookings.subtotal} + ${bookings.homeFee} - ${bookings.discount})`, fee: sql<number>`sum(${bookings.platformFee})`, staff: sql<number>`sum(${bookings.staffCommission})` })
      .from(bookings).where(eq(bookings.status, "completed")).groupBy(bookings.partnerId);
    data.pstats = Object.fromEntries(agg.map((a) => [a.p, { n: a.n, gross: Number(a.gross || 0), fee: Number(a.fee || 0), staff: Number(a.staff || 0) }]));
  }
  if (tab === "services" || tab === "cards") data.services = await db.select().from(services).orderBy(asc(services.sort));
  if (tab === "banners") data.banners = await db.select().from(banners).orderBy(asc(banners.sort));
  if (tab === "inventory") {
    data.warehouses = await db.select().from(warehouses);
    data.items = await db.select().from(inventoryItems).orderBy(asc(inventoryItems.warehouseId), asc(inventoryItems.sku));
    data.moves = await db.select().from(stockMovements).orderBy(desc(stockMovements.createdAt)).limit(400);
    data.requests = await loadStockRequests();
  }
  if (tab === "cards") {
    data.cards = await db.select().from(memberCards).orderBy(desc(memberCards.createdAt));
    const ids = (data.cards as { id: number }[]).map((c) => c.id);
    data.tx = ids.length ? await db.select().from(cardTx).where(inArray(cardTx.cardId, ids)).orderBy(desc(cardTx.createdAt)) : [];
  }
  if (tab === "coupons") data.coupons = await db.select().from(coupons).orderBy(desc(coupons.createdAt));
  if (tab === "reports") data.done = await loadDone(null, 120);
  if (tab === "settings") data.settings = Object.fromEntries((await db.select().from(settings)).filter((s) => !s.key.startsWith("vapid")).map((s) => [s.key, s.value]));

  const pendingPartners = ps.filter((p) => p.status === "pending").length;
  const [{ open }] = await db.select({ open: sql<number>`count(*)::int` }).from(bookings).where(inArray(bookings.status, ["pending"]));
  const salonOptions = (await db.select({ id: partners.id, name: partners.name }).from(partners).where(eq(partners.status, "approved")).orderBy(asc(partners.name))).filter((p) => p.id !== 1);

  return <AdminClient tab={tab} me={publicUser(u)} users={allUsers} staff={staff} customers={customers} partners={ps} data={data} pendingPartners={pendingPartners} openBookings={open} withId={Number(withId || 0)} partnerOptions={salonOptions} />;
}
