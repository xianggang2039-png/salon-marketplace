import { lp } from "@/lib/lang";
import { redirect } from "next/navigation";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { users, partners, warehouses, inventoryItems, stockMovements } from "@/db/schema";
import { getUser, publicUser } from "@/lib/auth";
import { loadBookings, loadDone, topServices } from "@/lib/manageData";
import { loadStockRequests } from "@/lib/inventory";
import PartnerClient from "./PartnerClient";

export const dynamic = "force-dynamic";

export default async function PartnerPage({ searchParams }: { searchParams: Promise<{ tab?: string; with?: string }> }) {
  const u = await getUser();
  if (!u) redirect(await lp("/login"));
  if (u.role !== "partner") redirect(await lp(u.role === "admin" ? "/admin" : u.role === "staff" ? "/staff" : "/account"));
  const sp = await searchParams;
  const TABS = ["overview", "orders", "team", "earnings", "inventory", "redeem", "radio", "messages", "broadcast", "settings"];
  const tab = TABS.includes(sp.tab || "") ? (sp.tab as string) : "overview";
  const withId = sp.with;
  const pid = u.partnerId || -1;
  const [p] = await db.select().from(partners).where(eq(partners.id, pid));
  const team = (await db.select().from(users).where(eq(users.partnerId, pid)).orderBy(asc(users.name))).map(publicUser);
  const data: Record<string, unknown> = {};
  if (p?.status === "approved") {
    if (tab === "overview") {
      data.done = await loadDone(pid, 45);
      data.recent = await loadBookings(pid, 60);
      data.top = await topServices(pid);
    }
    if (tab === "orders") data.bookings = await loadBookings(pid, 400);
    if (tab === "earnings") data.done = await loadDone(pid, 120);
    if (tab === "inventory" || tab === "overview") {
      const whs = await db.select().from(warehouses).where(eq(warehouses.partnerId, pid));
      const items = whs.length ? await db.select().from(inventoryItems).where(inArray(inventoryItems.warehouseId, whs.map((w) => w.id))) : [];
      data.warehouses = whs;
      data.items = items;
      data.lowStock = items.filter((i) => i.stock <= i.minStock);
      data.moves = items.length ? await db.select().from(stockMovements).where(inArray(stockMovements.itemId, items.map((i) => i.id))).orderBy(desc(stockMovements.createdAt)).limit(300) : [];
      data.requests = await loadStockRequests({ partnerId: pid });
    }
  }
  return <PartnerClient tab={tab} me={publicUser(u)} partner={p || null} team={team} data={data} withId={Number(withId || 0)} />;
}
