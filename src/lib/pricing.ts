import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { coupons, memberCards, services } from "@/db/schema";
import { getNum } from "./notify";
import { r2, todayDubai } from "./utils";

export type QuoteInput = { serviceIds: number[]; type: string; couponCode?: string; cardId?: number | null; userId?: number | null };

export async function quote(q: QuoteInput) {
  const ids = (q.serviceIds || []).map(Number).filter(Boolean);
  const rows = ids.length ? await db.select().from(services).where(inArray(services.id, ids)) : [];
  const items = ids.map((id) => rows.find((r) => r.id === id)).filter((x): x is (typeof rows)[number] => !!x);
  const subtotal = r2(items.reduce((a, b) => a + b.price, 0));
  const homeFeeSetting = await getNum("home_fee", 50);
  const freeOver = await getNum("free_home_over", 600);
  const vatRate = await getNum("vat", 5);
  const homeFee = q.type === "home" && subtotal > 0 && subtotal < freeOver ? homeFeeSetting : 0;
  let discount = 0;
  let couponMsg = "";
  let couponOk = false;
  const code = (q.couponCode || "").trim().toUpperCase();
  if (code) {
    const [c] = await db.select().from(coupons).where(eq(coupons.code, code));
    if (!c || c.status !== "active") couponMsg = "Invalid or used coupon";
    else if (c.userId && c.userId !== q.userId) couponMsg = "This coupon belongs to another member";
    else if (c.expiresAt && c.expiresAt < todayDubai()) couponMsg = "Coupon expired";
    else if (subtotal < c.minSpend) couponMsg = `Minimum spend AED ${c.minSpend}`;
    else {
      discount = c.type === "percent" ? r2((subtotal * c.value) / 100) : Math.min(c.value, subtotal);
      couponOk = true;
      couponMsg = c.title;
    }
  }
  const base = r2(subtotal + homeFee - discount);
  const vat = r2((base * vatRate) / 100);
  const total = r2(base + vat);
  let cardPaid = 0;
  let cardMsg = "";
  if (q.cardId && q.userId) {
    const [card] = await db.select().from(memberCards).where(and(eq(memberCards.id, Number(q.cardId)), eq(memberCards.userId, q.userId)));
    if (card && card.status === "active") {
      if (card.type === "value") cardPaid = r2(Math.min(card.balance, total));
      else if (card.sessions > 0) {
        const match = items.find((i) => i.id === card.serviceId);
        if (match) cardPaid = r2(Math.min(total, match.price * (1 + vatRate / 100)));
        else cardMsg = "Package card does not cover selected services";
      }
    }
  }
  return {
    items: items.map((i) => ({ id: i.id, nameEn: i.nameEn, nameZh: i.nameZh, price: i.price, duration: i.duration, home: i.home })),
    subtotal, homeFee, discount, vat, vatRate, total, cardPaid, due: r2(total - cardPaid), couponOk, couponMsg, couponCode: couponOk ? code : "", cardMsg,
    duration: items.reduce((a, b) => a + b.duration, 0),
  };
}
