"use client";
import Link from "@/components/L";
import { useEffect, useState, type ReactNode } from "react";
import {
  LayoutDashboard, CalendarDays, Users, UserCog, Store, Scissors, Images, Package, CreditCard, Ticket, ScanLine, MessageSquare,
  Megaphone, BarChart3, Settings, Briefcase, Wallet, Clock, User, Star, Home, Bell, HandCoins, LayoutGrid, LogOut, Globe, Crown, X,
} from "lucide-react";
import { useLang } from "./LangProvider";
import { Avatar } from "./ui";

const Icons = {
  LayoutDashboard, CalendarDays, Users, UserCog, Store, Scissors, Images, Package, CreditCard, Ticket, ScanLine, MessageSquare,
  Megaphone, BarChart3, Settings, Briefcase, Wallet, Clock, User, Star, Home, Bell, HandCoins,
};

export type NavItem = { k: string; en: string; zh: string; icon: keyof typeof Icons; badge?: number };

/**
 * Shared shell for every signed-in area.
 * `bottom` = keys shown in the phone tab bar (staff / partner / admin). The member centre omits it and uses the site-wide tab bar.
 */
export default function DashShell({ base, nav, tab, title, user, children, accent, bottom, adminLinks = [] }: {
  base: string; nav: NavItem[]; tab: string; title: string; user: { name: string; avatar: string; sub: string }; children: ReactNode; accent?: ReactNode; bottom?: string[]; adminLinks?: { href: string; en: string; zh: string }[];
}) {
  const { t, signOut } = useLang();
  const [more, setMore] = useState(false);
  useEffect(() => setMore(false), [tab]);
  const logout = signOut;
  const bn = (bottom || []).map((k) => nav.find((n) => n.k === k)).filter((n): n is NavItem => !!n);
  const inMore = bottom ? nav.filter((n) => !bottom.includes(n.k)) : [];
  const moreBadge = inMore.reduce((a, n) => a + (n.badge || 0), 0);
  const isAccount = base === "/account";

  return (
    <div className="bg-[#f7f3ed] min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-[1500px] flex">
        <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-ink text-white/80 min-h-[calc(100vh-4rem)] sticky top-16 self-start max-h-[calc(100vh-4rem)] overflow-y-auto no-scrollbar">
          <div className="p-6 border-b border-white/10 flex items-center gap-3">
            <Avatar src={user.avatar} name={user.name} size={44} />
            <div className="min-w-0">
              <div className="text-white font-medium truncate notranslate" translate="no">{user.name}</div>
              <div className="text-[11px] tracking-[.2em] uppercase text-gold-light truncate">{user.sub}</div>
            </div>
          </div>
          {accent && <div className="px-4 pt-4">{accent}</div>}
          <nav className="p-3 space-y-0.5 flex-1">
            {nav.map((n) => {
              const I = Icons[n.icon];
              const on = tab === n.k;
              return (
                <Link key={n.k} href={`${base}?tab=${n.k}`} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition ${on ? "bg-gradient-to-r from-gold to-gold-dark text-white shadow-lg" : "hover:bg-white/5"}`}>
                  <I size={17} />
                  <span className="flex-1">{t(n.en, n.zh)}</span>
                  {!!n.badge && <span className="text-[11px] rounded-full bg-rose text-white px-1.5 min-w-[18px] text-center">{n.badge}</span>}
                </Link>
              );
            })}
          </nav>
          <div className="p-3 border-t border-white/10 space-y-0.5 text-sm">
            <Link href="/" className="flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-white/5"><Globe size={16} />{t("View website", "返回网站")}</Link>
            {!isAccount && <Link href="/account" className="flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-white/5"><Crown size={16} />{t("Member centre", "会员中心")}</Link>}
            {adminLinks.map((l) => <Link key={l.href} href={l.href} className="flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-white/5"><Package size={16} />{t(l.en, l.zh)}</Link>)}
            <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-white/5 text-left"><LogOut size={16} />{t("Sign out", "退出登录")}</button>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          {/* phones: member centre keeps a scrollable sub-menu; consoles use the bottom bar below */}
          {!bottom && (
            <div className="lg:hidden sticky top-16 z-30 bg-ink overflow-x-auto no-scrollbar">
              <div className="flex gap-1 p-2 w-max">
                {nav.map((n) => {
                  const I = Icons[n.icon];
                  return (
                    <Link key={n.k} href={`${base}?tab=${n.k}`} className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs whitespace-nowrap ${tab === n.k ? "bg-gold text-white" : "text-white/70"}`}>
                      <I size={14} />{t(n.en, n.zh)}{!!n.badge && <span className="text-[11px] rounded-full bg-rose text-white px-1">{n.badge}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
          {accent && <div className="lg:hidden p-4 pb-0">{accent}</div>}
          <div className="p-4 sm:p-8">
            <h1 className="font-display text-3xl sm:text-4xl mb-5 sm:mb-6">{title}</h1>
            {children}
          </div>
          {bottom && <div className="h-20 lg:hidden" />}
        </div>
      </div>

      {bottom && (
        <>
          <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-ink text-white/60 border-t border-white/10" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
            <div className="grid h-[62px]" style={{ gridTemplateColumns: `repeat(${bn.length + 1}, minmax(0, 1fr))` }}>
              {bn.map((n) => {
                const I = Icons[n.icon];
                const on = tab === n.k;
                return (
                  <Link key={n.k} href={`${base}?tab=${n.k}`} className={`relative flex flex-col items-center justify-center gap-1 text-[11px] ${on ? "text-gold-light" : ""}`}>
                    <I size={20} strokeWidth={on ? 2 : 1.6} />
                    <span className="leading-none truncate max-w-full px-1">{t(n.en.split(" & ")[0], n.zh.split("与")[0])}</span>
                    {!!n.badge && <span className="absolute top-1.5 left-1/2 ml-2 text-[11px] rounded-full bg-rose text-white px-1 min-w-[15px] text-center">{n.badge}</span>}
                    {on && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-gold" />}
                  </Link>
                );
              })}
              <button onClick={() => setMore(true)} className={`relative flex flex-col items-center justify-center gap-1 text-[11px] ${inMore.some((n) => n.k === tab) ? "text-gold-light" : ""}`}>
                <LayoutGrid size={20} strokeWidth={1.6} />
                <span className="leading-none">{t("More", "更多")}</span>
                {!!moreBadge && <span className="absolute top-1.5 left-1/2 ml-2 text-[11px] rounded-full bg-rose text-white px-1 min-w-[15px] text-center">{moreBadge}</span>}
              </button>
            </div>
          </nav>
          {more && (
            <div className="lg:hidden fixed inset-0 z-[75] bg-ink/60 backdrop-blur-sm flex items-end" onClick={() => setMore(false)}>
              <div className="w-full bg-ivory rounded-t-3xl p-5 pb-8 max-h-[85vh] overflow-auto slide-in" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3"><Avatar src={user.avatar} name={user.name} size={40} /><div><div className="font-medium notranslate" translate="no">{user.name}</div><div className="text-[11px] tracking-widest uppercase text-gold">{user.sub}</div></div></div>
                  <button onClick={() => setMore(false)} className="h-9 w-9 rounded-full bg-cream grid place-items-center" aria-label="Close"><X size={16} /></button>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {nav.map((n) => {
                    const I = Icons[n.icon];
                    const on = tab === n.k;
                    return (
                      <Link key={n.k} href={`${base}?tab=${n.k}`} className={`relative rounded-2xl p-3 flex flex-col items-center gap-2 text-center ${on ? "bg-ink text-white" : "bg-white border hairline"}`}>
                        <I size={20} className={on ? "text-gold-light" : "text-gold"} strokeWidth={1.6} />
                        <span className="text-[11px] leading-tight">{t(n.en, n.zh)}</span>
                        {!!n.badge && <span className="absolute top-1.5 right-1.5 text-[11px] rounded-full bg-rose text-white px-1 min-w-[15px]">{n.badge}</span>}
                      </Link>
                    );
                  })}
                </div>
                <div className="grid grid-cols-3 gap-2 mt-4">
                  <Link href="/" className="btn btn-outline btn-sm"><Globe size={13} />{t("Website", "网站")}</Link>
                  <Link href="/account" className="btn btn-outline btn-sm"><Crown size={13} />{t("Member", "会员中心")}</Link>
                  {adminLinks.map((l) => <Link key={l.href} href={l.href} className="btn btn-outline btn-sm col-span-3"><Package size={13} />{t(l.en, l.zh)}</Link>)}
                  <button onClick={logout} className="btn btn-outline btn-sm"><LogOut size={13} />{t("Sign out", "退出")}</button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
