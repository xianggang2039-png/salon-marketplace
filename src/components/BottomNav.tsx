"use client";
import { useSearchParams } from "next/navigation";
import { Home, Sparkles, CalendarHeart, ClipboardList, UserRound, LayoutDashboard, MessageCircle } from "lucide-react";
import Link from "./L";
import { useBarePath, useLang } from "./LangProvider";
import { ROLE_HOME, wa } from "@/lib/utils";

type U = { id: number; name: string; role: string; avatar: string } | null;

/** Phone tab bar for the public site and the member centre. Staff / partner / admin consoles have their own bar (DashShell). */
export default function BottomNav({ user }: { user: U }) {
  const { t } = useLang();
  const path = useBarePath();
  const tab = useSearchParams().get("tab") || "";
  if (["/admin", "/staff", "/partner", "/book", "/login"].some((p) => path.startsWith(p))) return null;
  const inAccount = path.startsWith("/account");
  const worker = !!user && user.role !== "customer";
  const fourth = worker
    ? { href: ROLE_HOME[user!.role], I: LayoutDashboard, l: user!.role === "admin" ? t("Admin", "总后台") : user!.role === "partner" ? t("Back office", "商家后台") : t("Workspace", "工作台"), on: false }
    : { href: user ? "/account?tab=bookings" : "/login?next=/account?tab=bookings", I: ClipboardList, l: t("Bookings", "订单"), on: inAccount && tab === "bookings" };
  const items = [
    { href: "/", I: Home, l: t("Home", "首页"), on: path === "/" },
    { href: "/services", I: Sparkles, l: t("Services", "项目"), on: path.startsWith("/services") || path.startsWith("/salons") },
    null,
    fourth,
    { href: user ? "/account" : "/login?mode=register", I: UserRound, l: user ? t("Me", "我的") : t("Join", "注册"), on: inAccount && tab !== "bookings" },
  ];
  return (
    <>
      <div className="h-[76px] lg:hidden" />
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t hairline shadow-[0_-10px_30px_-20px_rgba(26,21,18,.4)]" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="grid grid-cols-5 h-[64px] max-w-lg mx-auto">
          {items.map((it, k) =>
            it ? (
              <Link key={k} href={it.href} className={`flex flex-col items-center justify-center gap-1 text-[10.5px] ${it.on ? "text-gold-dark font-medium" : "text-stone-500"}`}>
                {k === 4 && user?.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.avatar} alt="" className={`h-6 w-6 rounded-full object-cover ${it.on ? "ring-2 ring-gold" : "ring-1 ring-stone-200"}`} />
                ) : <it.I size={21} strokeWidth={it.on ? 2 : 1.6} />}
                <span className="leading-none truncate max-w-full px-1">{it.l}</span>
              </Link>
            ) : (
              <Link key={k} href="/book" className="relative flex flex-col items-center justify-end pb-2 text-[10.5px] text-gold-dark font-medium">
                <span className="absolute -top-5 h-14 w-14 rounded-full bg-gradient-to-br from-[#c4a36e] to-[#a07d47] text-white grid place-items-center shadow-[0_10px_24px_-8px_rgba(140,108,60,.9)] ring-4 ring-white"><CalendarHeart size={22} /></span>
                <span className="leading-none">{t("Book", "预约")}</span>
              </Link>
            )
          )}
        </div>
      </nav>
      {!inAccount && (
        <a href={wa("+971501110001", "Hello Lumière!")} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="fixed z-40 right-4 bottom-[92px] lg:bottom-6 lg:right-6 group flex items-center gap-3">
          <span className="hidden lg:block opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition bg-white text-ink text-xs rounded-full px-4 py-2 shadow-xl">{t("Chat with our concierge", "联系专属管家")}</span>
          <span className="h-12 w-12 lg:h-14 lg:w-14 rounded-full bg-[#25D366] text-white grid place-items-center shadow-2xl"><MessageCircle size={22} /></span>
        </a>
      )}
    </>
  );
}
