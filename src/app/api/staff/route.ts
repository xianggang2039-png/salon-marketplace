import { and, eq, isNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { bookings, bookingItems, users, inventoryItems, stockMovements, warehouses, partners } from "@/db/schema";
import { getUser } from "@/lib/auth";
import { clockIn, clockOut } from "@/lib/shift";
import { finalizeBooking } from "@/lib/booking";
import { adminIds, notify } from "@/lib/notify";
import { r2 } from "@/lib/utils";

export async function POST(req: Request) {
  const u = await getUser();
  if (!u || (u.role !== "staff" && u.role !== "partner")) return Response.json({ ok: false, error: "Forbidden" }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const loadOwn = async () => {
    const [bk] = await db.select().from(bookings).where(and(eq(bookings.id, Number(b.id)), eq(bookings.staffId, u.id)));
    return bk;
  };
  try {
    switch (b.action) {
      case "clockIn": await clockIn(u.id); return Response.json({ ok: true });
      case "clockOut": await clockOut(u.id); return Response.json({ ok: true });
      case "shift":
        await db.update(users).set({ autoShift: !!b.autoShift, workStart: String(b.workStart || "10:00"), workEnd: String(b.workEnd || "22:00") }).where(eq(users.id, u.id));
        return Response.json({ ok: true });
      case "profile": {
        const set: Partial<typeof users.$inferInsert> = {};
        for (const k of ["avatar", "bio", "phone", "title", "name"] as const) if (typeof b[k] === "string") set[k] = b[k];
        if (typeof b.photos === "string") { try { JSON.parse(b.photos); set.photos = b.photos; } catch { return Response.json({ ok: false, error: "Invalid photo list" }); } }
        if (b.showOnHome !== undefined) set.showOnHome = !!b.showOnHome;
        await db.update(users).set(set).where(eq(users.id, u.id));
        return Response.json({ ok: true });
      }
      case "accept": {
        const [bk] = await db.select().from(bookings).where(and(eq(bookings.id, Number(b.id)), eq(bookings.partnerId, u.partnerId || -1), isNull(bookings.staffId)));
        if (!bk || !["pending", "confirmed"].includes(bk.status)) return Response.json({ ok: false, error: "Job already taken" });
        await db.update(bookings).set({ staffId: u.id, status: "assigned" }).where(eq(bookings.id, bk.id));
        const [p] = await db.select().from(partners).where(eq(partners.id, bk.partnerId));
        await notify([bk.customerId], `Your artist is confirmed 💖`, `${u.name} will take care of booking ${bk.code} (${bk.date} ${bk.time}).`, "/account?tab=bookings");
        await notify([p?.ownerId || 0], `Job ${bk.code} accepted`, `${u.name} accepted the job`, "/partner?tab=orders");
        return Response.json({ ok: true });
      }
      case "depart": case "arrive": case "start": {
        const bk = await loadOwn();
        if (!bk) return Response.json({ ok: false, error: "Not your job" });
        const now = new Date();
        if (b.action === "depart") {
          await db.update(bookings).set({ status: "on_the_way", departedAt: now }).where(eq(bookings.id, bk.id));
          await notify([bk.customerId], `🚗 ${u.name} is on the way`, `Booking ${bk.code} — your artist has departed.`, "/account?tab=bookings");
        } else if (b.action === "arrive") {
          await db.update(bookings).set({ status: "arrived", arrivedAt: now }).where(eq(bookings.id, bk.id));
          await notify([bk.customerId], `📍 ${u.name} has arrived`, `Booking ${bk.code}`, "/account?tab=bookings");
        } else {
          await db.update(bookings).set({ status: "in_progress", startedAt: now }).where(eq(bookings.id, bk.id));
          const [first] = await db.select().from(bookingItems).where(and(eq(bookingItems.bookingId, bk.id), eq(bookingItems.status, "pending"))).orderBy(bookingItems.id).limit(1);
          if (first) await db.update(bookingItems).set({ status: "in_progress", startedAt: now }).where(eq(bookingItems.id, first.id));
        }
        return Response.json({ ok: true });
      }
      case "startItem": case "doneItem": {
        const [it] = await db.select().from(bookingItems).where(eq(bookingItems.id, Number(b.itemId)));
        if (!it) return Response.json({ ok: false, error: "Item not found" });
        const [bk] = await db.select().from(bookings).where(and(eq(bookings.id, it.bookingId), eq(bookings.staffId, u.id)));
        if (!bk) return Response.json({ ok: false, error: "Not your job" });
        if (b.action === "startItem") {
          await db.update(bookingItems).set({ status: "in_progress", startedAt: new Date() }).where(eq(bookingItems.id, it.id));
          if (bk.status !== "in_progress") await db.update(bookings).set({ status: "in_progress", startedAt: bk.startedAt || new Date() }).where(eq(bookings.id, bk.id));
        } else await db.update(bookingItems).set({ status: "done", completedAt: new Date(), startedAt: it.startedAt || new Date() }).where(eq(bookingItems.id, it.id));
        return Response.json({ ok: true });
      }
      case "finish": {
        const bk = await loadOwn();
        if (!bk) return Response.json({ ok: false, error: "Not your job" });
        const due = r2(bk.total - bk.cardPaid);
        let cash = Number(b.cash || 0);
        if (bk.paymentMethod === "cash" && !bk.paid) {
          if (!(b.cash !== undefined && b.cash !== "" && cash >= 0)) return Response.json({ ok: false, error: "Enter the cash amount collected" });
        } else cash = 0;
        await finalizeBooking(bk.id, cash);
        if (bk.paymentMethod === "cash" && Math.abs(cash - due) > 0.5)
          await notify(await adminIds(), `⚠️ Cash mismatch ${bk.code}`, `${u.name} collected AED ${cash}, due AED ${due}`, "/admin?tab=bookings");
        return Response.json({ ok: true });
      }
      case "useStock": {
        const [it] = await db.select().from(inventoryItems).where(eq(inventoryItems.id, Number(b.itemId)));
        if (!it) return Response.json({ ok: false, error: "Item not found" });
        const [wh] = await db.select().from(warehouses).where(and(eq(warehouses.id, it.warehouseId), or(isNull(warehouses.partnerId), eq(warehouses.partnerId, u.partnerId || -1))));
        if (!wh) return Response.json({ ok: false, error: "No access to this warehouse" });
        const qty = Math.abs(Number(b.qty) || 1);
        await db.update(inventoryItems).set({ stock: sql`${inventoryItems.stock} - ${qty}` }).where(eq(inventoryItems.id, it.id));
        await db.insert(stockMovements).values({ itemId: it.id, type: "out", qty, note: String(b.note || "Used in service"), userId: u.id, bookingCode: String(b.bookingCode || "") });
        if (it.stock - qty <= it.minStock) await notify(await adminIds(), `Low stock: ${it.name}`, `${wh.name} · ${r2(it.stock - qty)} ${it.unit} left`, "/admin?tab=inventory");
        return Response.json({ ok: true });
      }
    }
    return Response.json({ ok: false, error: "Unknown action" });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message });
  }
}
