"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { post } from "@/lib/utils";
import { toast } from "../dialog";
import { useLang } from "../LangProvider";
import type { bookings, bookingItems, users, partners, services, banners, inventoryItems, warehouses, stockMovements, memberCards, coupons, cardTx } from "@/db/schema";

export type BookingRow = typeof bookings.$inferSelect & { items: (typeof bookingItems.$inferSelect)[]; customerName: string; customerPhone: string; staffName: string; partnerName: string };
export type UserRow = Omit<typeof users.$inferSelect, "passwordHash">;
export type PartnerRow = typeof partners.$inferSelect;
export type ServiceRow = typeof services.$inferSelect;
export type BannerRow = typeof banners.$inferSelect;
export type ItemRow = typeof inventoryItems.$inferSelect;
export type WarehouseRow = typeof warehouses.$inferSelect;
export type MoveRow = typeof stockMovements.$inferSelect;
export type CardRow = typeof memberCards.$inferSelect;
export type CouponRow = typeof coupons.$inferSelect;
export type CardTxRow = typeof cardTx.$inferSelect;

export function useAct() {
  const router = useRouter();
  const { t } = useLang();
  const [busy, setBusy] = useState(false);
  /** okMsg: custom success text, or false to let the caller show its own. silent: no feedback at all. */
  const act = async (body: Record<string, unknown>, silent = false, okMsg?: string | false) => {
    setBusy(true);
    const r = await post<Record<string, unknown>>("/api/manage", body);
    setBusy(false);
    if (!silent) {
      if (!r.ok) toast(r.error || "Error", "err");
      else if (okMsg !== false) toast(okMsg || t("Saved ✓", "已保存 ✓"), "ok");
    }
    router.refresh();
    return r;
  };
  return { act, busy };
}
