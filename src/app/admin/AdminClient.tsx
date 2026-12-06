"use client";
import { useLang } from "@/components/LangProvider";
import DashShell, { type NavItem } from "@/components/DashShell";
import Chat from "@/components/Chat";
import Radio from "@/components/Radio";
import BookingsPanel from "@/components/manage/Bookings";
import { PeoplePanel, PartnersPanel } from "@/components/manage/People";
import { ServicesPanel, BannersPanel, SettingsPanel } from "@/components/manage/Catalog";
import InventoryPanel from "@/components/manage/Inventory";
import { CardsPanel, CouponsPanel, RedeemPanel, BroadcastPanel } from "@/components/manage/Marketing";
import { Dashboard, ReportsPanel } from "@/components/manage/Reports";
import type { UserRow, PartnerRow, BookingRow, ServiceRow, BannerRow, WarehouseRow, ItemRow, MoveRow, CardRow, CardTxRow, CouponRow } from "@/components/manage/common";
import type { DoneRow } from "@/lib/manageData";

export default function AdminClient({ tab, me, users, staff, customers, partners, data, pendingPartners, openBookings, withId, partnerOptions }: {
  tab: string; me: UserRow; users: UserRow[]; staff: UserRow[]; customers: UserRow[]; partners: PartnerRow[]; data: Record<string, unknown>; pendingPartners: number; openBookings: number; withId: number; partnerOptions: { id: number; name: string }[];
}) {
  const { t } = useLang();
  const nav: NavItem[] = [
    { k: "dashboard", en: "Dashboard", zh: "数据总览", icon: "LayoutDashboard" },
    { k: "bookings", en: "Bookings & dispatch", zh: "订单与派单", icon: "CalendarDays", badge: openBookings },
    { k: "customers", en: "Clients", zh: "客户管理", icon: "Users" },
    { k: "staff", en: "Staff", zh: "员工管理", icon: "UserCog" },
    { k: "partners", en: "Partners", zh: "合作加盟", icon: "Store", badge: pendingPartners },
    { k: "services", en: "Services & prices", zh: "项目与价格", icon: "Scissors" },
    { k: "banners", en: "Homepage carousel", zh: "首页轮播", icon: "Images" },
    { k: "inventory", en: "Inventory", zh: "仓库出入库", icon: "Package" },
    { k: "cards", en: "Membership cards", zh: "会员卡", icon: "CreditCard" },
    { k: "coupons", en: "Coupons", zh: "优惠券", icon: "Ticket" },
    { k: "redeem", en: "Redeem", zh: "核销", icon: "ScanLine" },
    { k: "reports", en: "Reports & settlement", zh: "报表与结算", icon: "BarChart3" },
    { k: "radio", en: "Dispatch radio", zh: "调度对讲", icon: "Bell" },
    { k: "messages", en: "Messages", zh: "消息中心", icon: "MessageSquare" },
    { k: "broadcast", en: "Push notifications", zh: "推送通知", icon: "Megaphone" },
    { k: "settings", en: "Commission & settings", zh: "佣金与设置", icon: "Settings" },
  ];
  const cur = nav.find((n) => n.k === tab) || nav[0];
  return (
    <DashShell base="/admin" bottom={["dashboard", "bookings", "radio", "messages"]} nav={nav} tab={cur.k} title={t(cur.en, cur.zh)} user={{ name: me.name, avatar: me.avatar, sub: t("Platform admin", "平台管理员") }} adminLinks={[{ href: "/code", en: "Full source code & download", zh: "完整源码与下载" }]}>
      {cur.k === "dashboard" && <Dashboard isAdmin base="/admin" done={data.done as DoneRow[]} recent={data.recent as BookingRow[]} staff={staff} top={data.top as { name: string; n: number; rev: number }[]} lowStock={data.lowStock as ItemRow[]} pendingPartners={pendingPartners} />}
      {cur.k === "bookings" && <BookingsPanel isAdmin base="/admin" bookings={data.bookings as BookingRow[]} staff={staff} partners={partners} />}
      {cur.k === "customers" && <PeoplePanel kind="customer" isAdmin base="/admin" users={customers} partners={partners} stats={data.stats as Record<number, { n: number; spend: number }>} />}
      {cur.k === "staff" && <PeoplePanel kind="staff" isAdmin base="/admin" users={staff} partners={partners} stats={data.stats as Record<number, { n: number; spend: number; com: number }>} />}
      {cur.k === "partners" && <PartnersPanel partners={partners} owners={users.filter((u) => u.role === "partner" || u.role === "admin")} stats={data.pstats as Record<number, { n: number; gross: number; fee: number; staff: number }>} />}
      {cur.k === "services" && <ServicesPanel services={data.services as ServiceRow[]} />}
      {cur.k === "banners" && <BannersPanel banners={data.banners as BannerRow[]} />}
      {cur.k === "inventory" && <InventoryPanel isAdmin warehouses={data.warehouses as WarehouseRow[]} items={data.items as ItemRow[]} moves={data.moves as MoveRow[]} partners={partners} users={users} requests={(data.requests as never[]) || []} />}
      {cur.k === "cards" && <CardsPanel cards={data.cards as CardRow[]} tx={data.tx as CardTxRow[]} customers={customers} services={data.services as ServiceRow[]} />}
      {cur.k === "coupons" && <CouponsPanel coupons={data.coupons as CouponRow[]} customers={customers} />}
      {cur.k === "redeem" && <RedeemPanel />}
      {cur.k === "reports" && <ReportsPanel isAdmin done={data.done as DoneRow[]} staff={staff} partners={partners} />}
      {cur.k === "radio" && <Radio partnerOptions={partnerOptions} currentUser={{ id: me.id, name: me.name, role: me.role, partnerId: me.partnerId ?? null }} />}
      {cur.k === "messages" && <Chat initialWith={withId || undefined} />}
      {cur.k === "broadcast" && <BroadcastPanel isAdmin users={users} />}
      {cur.k === "settings" && <SettingsPanel settings={data.settings as Record<string, string>} />}
    </DashShell>
  );
}
