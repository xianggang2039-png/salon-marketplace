import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  bookings, users, partners, services, banners, inventoryItems, stockMovements, warehouses, memberCards, cardTx, coupons, memberCards as mc,
} from "@/db/schema";
import { getUser, hashPw } from "@/lib/auth";
import { finalizeBooking } from "@/lib/booking";
import { notify, setSetting } from "@/lib/notify";
import { r2, todayDubai } from "@/lib/utils";

const ok = (extra: Record<string, unknown> = {}) => Response.json({ ok: true, ...extra });
const err = (error: string) => Response.json({ ok: false, error });
const num = (v: unknown, d = 0) => (v === "" || v === null || v === undefined || isNaN(Number(v)) ? d : Number(v));
const rand = (n: number) => Array.from({ length: n }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");

export async function POST(req: Request) {
  const u = await getUser();
  if (!u || (u.role !== "admin" && u.role !== "partner")) return Response.json({ ok: false, error: "Forbidden" }, { status: 403 });
  const isAdmin = u.role === "admin";
  const pid = u.partnerId || -1;
  const b = await req.json().catch(() => ({}));
  const adminOnly = () => (!isAdmin ? err("Admin only") : null);

  try {
    switch (b.action) {
      /* ---------------- bookings ---------------- */
      case "booking.update": {
        const [bk] = await db.select().from(bookings).where(eq(bookings.id, num(b.id)));
        if (!bk || (!isAdmin && bk.partnerId !== pid)) return err("Not found");
        const set: Partial<typeof bookings.$inferInsert> = {};
        if (b.staffId !== undefined) {
          const sid = b.staffId ? num(b.staffId) : null;
          if (sid) {
            const [s] = await db.select().from(users).where(eq(users.id, sid));
            if (!s || (!isAdmin && s.partnerId !== pid)) return err("Invalid staff");
            if (isAdmin && s.partnerId && s.partnerId !== bk.partnerId) set.partnerId = s.partnerId;
            await notify([sid], bk.type === "home" ? `🏠 Home job assigned ${bk.code}` : `New job assigned ${bk.code}`, `${bk.date} ${bk.time} · ${bk.area}`, "/staff");
            await notify([bk.customerId], `Your artist: ${s.name}`, `Booking ${bk.code} ${bk.date} ${bk.time}`, "/account?tab=bookings");
            if (["pending", "confirmed"].includes(bk.status)) set.status = "assigned";
          }
          set.staffId = sid;
        }
        if (typeof b.notes === "string") set.notes = b.notes;
        if (typeof b.date === "string" && b.date) set.date = b.date;
        if (typeof b.time === "string" && b.time) set.time = b.time;
        if (b.paid !== undefined) set.paid = !!b.paid;
        if (b.status && b.status !== bk.status) {
          if (b.status === "completed") {
            if (Object.keys(set).length) await db.update(bookings).set(set).where(eq(bookings.id, bk.id));
            await finalizeBooking(bk.id, b.cash !== undefined ? num(b.cash) : undefined);
            return ok();
          }
          set.status = b.status;
          const msg: Record<string, string> = { confirmed: "confirmed ✅", cancelled: "cancelled", on_the_way: "— artist on the way 🚗", arrived: "— artist arrived 📍", in_progress: "— service started" };
          await notify([bk.customerId], `Booking ${bk.code} ${msg[b.status] || b.status}`, `${bk.date} ${bk.time}`, "/account?tab=bookings");
          if (b.status === "cancelled" && bk.cardId && bk.cardPaid > 0) {
            const [card] = await db.select().from(mc).where(eq(mc.id, bk.cardId));
            if (card?.type === "value") await db.update(mc).set({ balance: sql`${mc.balance} + ${bk.cardPaid}` }).where(eq(mc.id, card.id));
            else if (card) await db.update(mc).set({ sessions: sql`${mc.sessions} + 1` }).where(eq(mc.id, card.id));
          }
        }
        if (Object.keys(set).length) await db.update(bookings).set(set).where(eq(bookings.id, bk.id));
        return ok();
      }
      case "booking.settle": {
        const deny = adminOnly(); if (deny) return deny;
        const ids: number[] = (b.ids || []).map(Number);
        if (b.partnerId) await db.update(bookings).set({ settled: true }).where(and(eq(bookings.partnerId, num(b.partnerId)), eq(bookings.status, "completed"), eq(bookings.settled, false)));
        else if (ids.length) await db.update(bookings).set({ settled: true }).where(inArray(bookings.id, ids));
        return ok();
      }

      /* ---------------- users ---------------- */
      case "user.save": {
        const id = b.id ? num(b.id) : null;
        let target = null;
        if (id) {
          [target] = await db.select().from(users).where(eq(users.id, id));
          if (!target) return err("User not found");
          if (!isAdmin && (target.partnerId !== pid || !["staff", "partner"].includes(target.role))) return err("Forbidden");
        }
        const role = isAdmin ? String(b.role || target?.role || "customer") : target?.role === "partner" ? "partner" : "staff";
        const set: Partial<typeof users.$inferInsert> = {
          name: String(b.name || target?.name || ""), email: String(b.email || target?.email || "").toLowerCase().trim(), phone: String(b.phone ?? target?.phone ?? ""),
          role, title: String(b.title ?? target?.title ?? ""), skills: String(b.skills ?? target?.skills ?? ""), bio: String(b.bio ?? target?.bio ?? ""),
          avatar: String(b.avatar ?? target?.avatar ?? ""), address: String(b.address ?? target?.address ?? ""), area: String(b.area ?? target?.area ?? ""),
          workStart: String(b.workStart || target?.workStart || "10:00"), workEnd: String(b.workEnd || target?.workEnd || "22:00"),
          autoShift: b.autoShift !== undefined ? !!b.autoShift : target?.autoShift ?? false,
          commissionRate: b.commissionRate === "" || b.commissionRate === null || b.commissionRate === undefined ? target?.commissionRate ?? null : num(b.commissionRate),
          notes: String(b.notes ?? target?.notes ?? ""), birthday: String(b.birthday ?? target?.birthday ?? ""),
          photos: (() => { if (typeof b.photos !== "string") return target?.photos ?? "[]"; try { const v = JSON.parse(b.photos); if (!Array.isArray(v) || v.some((x) => typeof x !== "string")) throw new Error("bad"); return b.photos; } catch { return "__INVALID__"; } })(),
          showOnHome: b.showOnHome !== undefined ? !!b.showOnHome : (target?.showOnHome ?? true),
          active: b.active !== undefined ? !!b.active : target?.active ?? true,
          partnerId: isAdmin ? (b.partnerId ? num(b.partnerId) : role === "customer" ? null : target?.partnerId ?? null) : pid,
        };
        if (isAdmin) {
          if (b.points !== undefined && b.points !== "") set.points = num(b.points);
          if (b.tier) set.tier = String(b.tier);
        }
        if (set.photos === "__INVALID__") return err("Photo list must be a valid list of image links");
        if (set.photos) set.photos = String(set.photos);
        if (id) await db.update(users).set(set).where(eq(users.id, id));
        else {
          const pw = String(b.password || "123456");
          await db.insert(users).values({ ...(set as typeof users.$inferInsert), passwordHash: hashPw(pw) });
        }
        return ok();
      }
      case "user.password": {
        const [t] = await db.select().from(users).where(eq(users.id, num(b.id)));
        if (!t || (!isAdmin && t.partnerId !== pid)) return err("Forbidden");
        if (String(b.password || "").length < 6) return err("Password must be 6+ characters");
        await db.update(users).set({ passwordHash: hashPw(String(b.password)) }).where(eq(users.id, t.id));
        await notify([t.id], "Your password was reset", "Please sign in with the new password provided by the team.", "/login");
        return ok();
      }
      case "user.toggle": {
        const [t] = await db.select().from(users).where(eq(users.id, num(b.id)));
        if (!t || (!isAdmin && t.partnerId !== pid) || t.id === u.id) return err("Forbidden");
        await db.update(users).set({ active: !t.active }).where(eq(users.id, t.id));
        return ok();
      }

      /* ---------------- partners ---------------- */
      case "partner.save": {
        const id = b.id ? num(b.id) : null;
        if (!isAdmin && id !== pid) return err("Forbidden");
        const set: Partial<typeof partners.$inferInsert> = {};
        for (const k of ["name", "type", "description", "address", "area", "phone", "image", "openTime", "closeTime", "tradeLicense"] as const)
          if (typeof b[k] === "string") set[k] = b[k];
        for (const k of ["offersHome", "offersStore", "online"] as const) if (b[k] !== undefined) set[k] = !!b[k];
        if (isAdmin) {
          if (b.commissionRate !== undefined && b.commissionRate !== "") set.commissionRate = num(b.commissionRate, 20);
          if (b.status) set.status = String(b.status);
          if (b.ownerId) set.ownerId = num(b.ownerId);
        } else delete set.type;
        if (id) await db.update(partners).set(set).where(eq(partners.id, id));
        else await db.insert(partners).values({ name: set.name || "New partner", ...set, status: set.status || "approved" });
        return ok();
      }
      case "partner.status": {
        const deny = adminOnly(); if (deny) return deny;
        const [p] = await db.update(partners).set({ status: String(b.status) }).where(eq(partners.id, num(b.id))).returning();
        if (p?.ownerId) await notify([p.ownerId], b.status === "approved" ? "🎉 Your partnership is approved" : `Partnership ${b.status}`, p.name, "/partner");
        return ok();
      }

      /* ---------------- catalogue ---------------- */
      case "service.save": {
        const deny = adminOnly(); if (deny) return deny;
        const v = {
          category: String(b.category || "hair"), nameEn: String(b.nameEn || ""), nameZh: String(b.nameZh || ""), descEn: String(b.descEn || ""), descZh: String(b.descZh || ""),
          price: num(b.price), duration: num(b.duration, 60), image: String(b.image || ""), home: !!b.home, popular: !!b.popular, active: b.active !== false,
        };
        if (!v.nameEn) return err("Name required");
        if (b.id) await db.update(services).set(v).where(eq(services.id, num(b.id)));
        else await db.insert(services).values(v);
        return ok();
      }
      case "service.delete": {
        const deny = adminOnly(); if (deny) return deny;
        await db.update(services).set({ active: false }).where(eq(services.id, num(b.id)));
        return ok();
      }
      case "banner.save": {
        const deny = adminOnly(); if (deny) return deny;
        const v = { image: String(b.image || ""), titleEn: String(b.titleEn || ""), titleZh: String(b.titleZh || ""), subEn: String(b.subEn || ""), subZh: String(b.subZh || ""), link: String(b.link || "/book"), sort: num(b.sort), active: b.active !== false };
        if (!v.image || !v.titleEn) return err("Image and title required");
        if (b.id) await db.update(banners).set(v).where(eq(banners.id, num(b.id)));
        else await db.insert(banners).values(v);
        return ok();
      }
      case "banner.delete": {
        const deny = adminOnly(); if (deny) return deny;
        await db.delete(banners).where(eq(banners.id, num(b.id)));
        return ok();
      }

      /* ---------------- inventory ---------------- */
      case "warehouse.save": {
        const v = { name: String(b.name || ""), location: String(b.location || ""), partnerId: isAdmin ? (b.partnerId ? num(b.partnerId) : null) : pid };
        if (!v.name) return err("Name required");
        await db.insert(warehouses).values(v);
        return ok();
      }
      case "inv.save": {
        const [wh] = await db.select().from(warehouses).where(eq(warehouses.id, num(b.warehouseId)));
        if (!wh || (!isAdmin && wh.partnerId !== pid)) return err("Invalid warehouse");
        const v = { warehouseId: wh.id, sku: String(b.sku || rand(6)), name: String(b.name || ""), category: String(b.category || "General"), unit: String(b.unit || "pcs"), minStock: num(b.minStock, 5), cost: num(b.cost), image: String(b.image || "") };
        if (!v.name) return err("Name required");
        if (b.id) await db.update(inventoryItems).set(v).where(eq(inventoryItems.id, num(b.id)));
        else {
          const [it] = await db.insert(inventoryItems).values({ ...v, stock: num(b.stock) }).returning();
          if (num(b.stock) > 0) await db.insert(stockMovements).values({ itemId: it.id, type: "in", qty: num(b.stock), note: "Opening stock", userId: u.id });
        }
        return ok();
      }
      case "inv.move": {
        const [it] = await db.select().from(inventoryItems).where(eq(inventoryItems.id, num(b.itemId)));
        if (!it) return err("Item not found");
        const [wh] = await db.select().from(warehouses).where(eq(warehouses.id, it.warehouseId));
        if (!isAdmin && wh?.partnerId !== pid) return err("Forbidden");
        const qty = Math.abs(num(b.qty));
        if (!qty && b.type !== "adjust") return err("Quantity required");
        const type = ["in", "out", "adjust"].includes(b.type) ? b.type : "in";
        const newStock = type === "in" ? it.stock + qty : type === "out" ? it.stock - qty : num(b.qty);
        if (newStock < 0) return err("Insufficient stock");
        await db.update(inventoryItems).set({ stock: r2(newStock) }).where(eq(inventoryItems.id, it.id));
        await db.insert(stockMovements).values({ itemId: it.id, type, qty: type === "adjust" ? r2(newStock - it.stock) : qty, note: String(b.note || ""), userId: u.id, bookingCode: String(b.bookingCode || "") });
        if (b.toWarehouseId && type === "out") {
          const [dest] = await db.select().from(inventoryItems).where(and(eq(inventoryItems.warehouseId, num(b.toWarehouseId)), eq(inventoryItems.sku, it.sku)));
          if (dest) await db.update(inventoryItems).set({ stock: sql`${inventoryItems.stock} + ${qty}` }).where(eq(inventoryItems.id, dest.id));
          else {
            const [n] = await db.insert(inventoryItems).values({ warehouseId: num(b.toWarehouseId), sku: it.sku, name: it.name, category: it.category, unit: it.unit, minStock: it.minStock, cost: it.cost, image: it.image, stock: qty }).returning();
            await db.insert(stockMovements).values({ itemId: n.id, type: "in", qty, note: `Transfer from ${wh?.name}`, userId: u.id });
          }
          if (dest) await db.insert(stockMovements).values({ itemId: dest.id, type: "in", qty, note: `Transfer from ${wh?.name}`, userId: u.id });
        }
        return ok();
      }

      /* ---------------- membership cards ---------------- */
      case "card.issue": {
        const deny = adminOnly(); if (deny) return deny;
        const type = b.type === "sessions" ? "sessions" : "value";
        const code = `LMC-${Date.now().toString().slice(-6)}`;
        const [card] = await db.insert(memberCards).values({
          code, userId: num(b.userId), name: String(b.name || (type === "value" ? "Value Card" : "Package Card")), type,
          balance: type === "value" ? num(b.amount) : 0, sessions: type === "sessions" ? num(b.sessions) : 0,
          serviceId: b.serviceId ? num(b.serviceId) : null, expiresAt: String(b.expiresAt || ""),
        }).returning();
        await db.insert(cardTx).values({ cardId: card.id, type: "issue", amount: card.balance, sessions: card.sessions, note: String(b.note || "Issued"), operatorId: u.id });
        await notify([card.userId], `💳 New membership card: ${card.name}`, type === "value" ? `Balance AED ${card.balance}` : `${card.sessions} sessions`, "/account?tab=wallet");
        return ok({ code });
      }
      case "card.topup": case "card.consume": {
        if (b.action === "card.topup") { const deny = adminOnly(); if (deny) return deny; }
        const [card] = b.code
          ? await db.select().from(memberCards).where(eq(memberCards.code, String(b.code).trim().toUpperCase()))
          : await db.select().from(memberCards).where(eq(memberCards.id, num(b.cardId)));
        if (!card || card.status !== "active") return err("Card not found or inactive");
        if (card.expiresAt && card.expiresAt < todayDubai()) return err("Card expired");
        const sign = b.action === "card.topup" ? 1 : -1;
        const amount = Math.abs(num(b.amount)) * sign;
        const sess = Math.abs(num(b.sessions)) * sign;
        if (card.balance + amount < 0 || card.sessions + sess < 0) return err("Insufficient balance / sessions");
        await db.update(memberCards).set({ balance: r2(card.balance + amount), sessions: card.sessions + sess }).where(eq(memberCards.id, card.id));
        await db.insert(cardTx).values({ cardId: card.id, type: sign > 0 ? "topup" : "consume", amount, sessions: sess, note: String(b.note || ""), operatorId: u.id });
        await notify([card.userId], sign > 0 ? `Card topped up: ${card.name}` : `Card redeemed: ${card.name}`, `${amount ? `AED ${amount}` : ""} ${sess ? `${sess} session(s)` : ""}`.trim(), "/account?tab=wallet");
        return ok();
      }
      case "card.status": {
        const deny = adminOnly(); if (deny) return deny;
        await db.update(memberCards).set({ status: String(b.status) }).where(eq(memberCards.id, num(b.id)));
        return ok();
      }

      /* ---------------- coupons ---------------- */
      case "coupon.issue": {
        const deny = adminOnly(); if (deny) return deny;
        const base = { title: String(b.title || "Gift coupon"), type: b.type === "fixed" ? "fixed" : "percent", value: num(b.value), minSpend: num(b.minSpend), expiresAt: String(b.expiresAt || "") };
        if (!base.value) return err("Value required");
        const created: string[] = [];
        let userIds: number[] = (b.userIds || []).map(Number).filter(Boolean);
        if (b.target === "allCustomers") userIds = (await db.select({ id: users.id }).from(users).where(eq(users.role, "customer"))).map((x) => x.id);
        if (b.target === "tier" && b.tier) userIds = (await db.select({ id: users.id }).from(users).where(and(eq(users.role, "customer"), eq(users.tier, String(b.tier))))).map((x) => x.id);
        if (b.code) {
          await db.insert(coupons).values({ ...base, code: String(b.code).toUpperCase().trim(), reusable: !!b.reusable });
          created.push(String(b.code).toUpperCase());
        } else if (userIds.length) {
          for (const id of userIds) {
            const code = `LM-${rand(6)}`;
            await db.insert(coupons).values({ ...base, code, userId: id });
            created.push(code);
          }
          await notify(userIds, `🎁 You received a coupon`, `${base.title}`, "/account?tab=wallet");
        } else {
          for (let i = 0; i < Math.min(num(b.count, 1), 500); i++) {
            const code = `LM-${rand(6)}`;
            await db.insert(coupons).values({ ...base, code });
            created.push(code);
          }
        }
        return ok({ codes: created });
      }
      case "coupon.redeem": {
        const [c] = await db.select().from(coupons).where(eq(coupons.code, String(b.code || "").trim().toUpperCase()));
        if (!c) return err("Coupon not found");
        if (c.status !== "active") return err(`Coupon already ${c.status}`);
        if (c.expiresAt && c.expiresAt < todayDubai()) return err("Coupon expired");
        if (b.verifyOnly) return ok({ coupon: c });
        if (!c.reusable) await db.update(coupons).set({ status: "used", usedAt: new Date(), usedBy: c.userId, bookingCode: String(b.bookingCode || "In-store") }).where(eq(coupons.id, c.id));
        return ok({ coupon: c });
      }
      case "coupon.void": {
        const deny = adminOnly(); if (deny) return deny;
        await db.update(coupons).set({ status: "void" }).where(eq(coupons.id, num(b.id)));
        return ok();
      }

      /* ---------------- broadcast ---------------- */
      case "broadcast": {
        const title = String(b.title || "").trim();
        if (!title) return err("Title required");
        let ids: number[] = [];
        if (!isAdmin) ids = (await db.select({ id: users.id }).from(users).where(and(eq(users.partnerId, pid), eq(users.role, "staff")))).map((x) => x.id);
        else if (b.target === "user") ids = [num(b.userId)];
        else {
          const roles = b.target === "customers" ? ["customer"] : b.target === "staff" ? ["staff"] : b.target === "partners" ? ["partner"] : ["customer", "staff", "partner"];
          ids = (await db.select({ id: users.id }).from(users).where(and(inArray(users.role, roles), eq(users.active, true)))).map((x) => x.id);
        }
        await notify(ids, title, String(b.body || ""), String(b.link || ""));
        return ok({ sent: ids.length });
      }

      /* ---------------- settings ---------------- */
      case "settings.save": {
        const deny = adminOnly(); if (deny) return deny;
        for (const k of ["commission_default", "staff_commission", "home_fee", "vat", "min_home_order", "free_home_over", "platform_whatsapp"])
          if (b[k] !== undefined) await setSetting(k, String(b[k]));
        if (b.applyAll) await db.update(partners).set({ commissionRate: num(b.commission_default, 20) }).where(inArray(partners.type, ["salon", "freelancer"]));
        return ok();
      }
    }
    return err("Unknown action");
  } catch (e) {
    return err((e as Error).message);
  }
}
