"use client";
import { useState } from "react";
import Link from "@/components/L";
import { Hourglass, Briefcase, Power } from "lucide-react";
import { useLang } from "@/components/LangProvider";
import DashShell, { type NavItem } from "@/components/DashShell";
import Chat from "@/components/Chat";
import Radio from "@/components/Radio";
import BookingsPanel from "@/components/manage/Bookings";
import { PeoplePanel, PartnerForm } from "@/components/manage/People";
import InventoryPanel from "@/components/manage/Inventory";
import { RedeemPanel, BroadcastPanel } from "@/components/manage/Marketing";
import { Dashboard, ReportsPanel } from "@/components/manage/Reports";
import { useAct, type UserRow, type PartnerRow, type BookingRow, type WarehouseRow, type ItemRow, type MoveRow } from "@/components/manage/common";
import type { DoneRow } from "@/lib/manageData";

export default function PartnerClient({ tab, me, partner, team, data, withId }: { tab: string; me: UserRow; partner: PartnerRow | null; team: UserRow[]; data: Record<string, unknown>; withId: number }) {
  const { t } = useLang();
  const { act, busy } = useAct();
  const [form, setForm] = useState<Partial<PartnerRow>>(partner || {});

  if (!partner || partner.status !== "approved") {
    return (
      <div className="min-h-[70vh] grid place-items-center px-6 bg-[#f7f3ed]">
        <div className="card p-10 max-w-lg text-center">
          <Hourglass className="mx-auto text-gold" size={40} />
          <h1 className="font-display text-4xl mt-4">{partner?.status === "suspended" ? t("Account suspended", "账号已暂停") : t("Application under review", "申请审核中")}</h1>
          <p className="text-stone-500 mt-3">{t("Our partnerships team will review your details within 24 hours. You'll receive a notification once approved.", "合作团队将在 24 小时内审核，通过后您会收到通知。")}</p>
          <p className="text-sm mt-4"><b>{partner?.name}</b> · {partner?.area}</p>
          <Link href="/account?tab=messages" className="btn btn-gold mt-6">{t("Message the platform", "联系平台")}</Link>
        </div>
      </div>
    );
  }
  const staff = team.filter((x) => x.role === "staff" || x.skills);
  const nav: NavItem[] = [
    { k: "overview", en: "Overview", zh: "总览", icon: "LayoutDashboard" },
    { k: "orders", en: "Orders & dispatch", zh: "接单与派单", icon: "CalendarDays" },
    { k: "team", en: "My team", zh: "我的团队", icon: "UserCog" },
    { k: "earnings", en: "Earnings & commission", zh: "收入与佣金", icon: "BarChart3" },
    { k: "inventory", en: "Inventory", zh: "出入库", icon: "Package" },
    { k: "redeem", en: "Redeem", zh: "核销", icon: "ScanLine" },
    { k: "radio", en: "Dispatch radio", zh: "调度对讲", icon: "Bell" },
    { k: "messages", en: "Messages", zh: "消息", icon: "MessageSquare" },
    { k: "broadcast", en: "Notify team", zh: "通知团队", icon: "Megaphone" },
    { k: "settings", en: "Salon profile", zh: "门店设置", icon: "Settings" },
  ];
  const cur = nav.find((n) => n.k === tab) || nav[0];
  const accent = (
    <div className="space-y-2">
      <button disabled={busy} onClick={() => act({ action: "partner.save", id: partner.id, online: !partner.online })} className={`w-full rounded-2xl p-3 flex items-center justify-between text-white ${partner.online ? "bg-emerald-600" : "bg-stone-600"}`}>
        <span className="text-left"><span className="block text-[11px] tracking-widest uppercase opacity-80">{t("Accepting bookings", "接单状态")}</span><span className="font-display text-lg">{partner.online ? t("Online", "营业中") : t("Paused", "已暂停")}</span></span><Power size={18} />
      </button>
      {me.skills && <Link href="/staff" className="w-full rounded-2xl p-3 flex items-center gap-2 bg-gold text-white text-sm"><Briefcase size={16} />{t("My jobs & clock-in", "我的接单与打卡")}</Link>}
    </div>
  );
  return (
    <DashShell base="/partner" bottom={["overview", "orders", "radio", "messages"]} nav={nav} tab={cur.k} title={t(cur.en, cur.zh)} user={{ name: partner.name, avatar: partner.image || me.avatar, sub: `${partner.type} · ${partner.commissionRate}% ${t("commission", "抽佣")}` }} accent={accent}>
      {cur.k === "overview" && <Dashboard isAdmin={false} base="/partner" done={data.done as DoneRow[]} recent={data.recent as BookingRow[]} staff={staff} top={data.top as { name: string; n: number; rev: number }[]} lowStock={(data.lowStock as ItemRow[]) || []} pendingPartners={0} />}
      {cur.k === "orders" && <BookingsPanel isAdmin={false} base="/partner" bookings={data.bookings as BookingRow[]} staff={staff} partners={[partner]} />}
      {cur.k === "team" && <PeoplePanel kind="staff" isAdmin={false} base="/partner" users={team.filter((x) => x.id !== me.id || !!x.skills)} partners={[partner]} />}
      {cur.k === "earnings" && (
        <div className="space-y-4">
          <div className="card p-5 text-sm text-stone-600">{t(`Platform commission rate: ${partner.commissionRate}%. Net earnings = revenue − platform commission. Staff commission is shown for your payroll.`, `平台抽佣比例：${partner.commissionRate}%。净收入 = 营业额 − 平台佣金。员工佣金供您发放工资参考。`)}</div>
          <ReportsPanel isAdmin={false} done={data.done as DoneRow[]} staff={staff} partners={[partner]} />
        </div>
      )}
      {cur.k === "inventory" && <InventoryPanel isAdmin={false} warehouses={data.warehouses as WarehouseRow[]} items={data.items as ItemRow[]} moves={data.moves as MoveRow[]} partners={[partner]} users={team} requests={(data.requests as never[]) || []} />}
      {cur.k === "redeem" && <RedeemPanel />}
      {cur.k === "radio" && <Radio currentUser={{ id: me.id, name: me.name, role: me.role, partnerId: me.partnerId ?? null }} />}
      {cur.k === "messages" && <Chat initialWith={withId || undefined} />}
      {cur.k === "broadcast" && <BroadcastPanel isAdmin={false} users={team} />}
      {cur.k === "settings" && (
        <div className="card p-6 max-w-3xl">
          <PartnerForm value={form} onChange={setForm} />
          <button disabled={busy} onClick={() => act({ action: "partner.save", ...form, id: partner.id })} className="btn btn-gold w-full mt-4">{t("Save", "保存")}</button>
        </div>
      )}
    </DashShell>
  );
}
