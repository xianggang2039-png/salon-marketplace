"use client";
import Link from "@/components/L";
import { useEffect, useRef, useState } from "react";
import { Menu, X, LayoutDashboard, LogOut, UserRound, ChevronDown, ArrowRight, Home, Phone, CalendarDays, Wallet, MessageSquare, Settings2, Crown } from "lucide-react";
import { useBarePath, useLang } from "./LangProvider";
import LangMenu from "./LangMenu";
import NotificationCenter from "./NotificationCenter";
import { CATEGORIES, px, ROLE_HOME } from "@/lib/utils";

type U = { id: number; name: string; role: string; avatar: string } | null;

export default function Header({ user }: { user: U }) {
  const { t, lang, signOut } = useLang();
  const path = useBarePath();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobCat, setMobCat] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const overlay = path === "/" && !scrolled && !mega;
  const dash = ["/admin", "/staff", "/partner", "/account"].some((p) => path.startsWith(p));

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on);
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { setOpen(false); setMenu(false); setMega(false); }, [path]);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const nav = [
    { href: "/book?type=home", en: "Home Service", zh: "上门服务" },
    { href: "/salons", en: "Salons & Artists", zh: "门店与美容师" },
    { href: "/membership", en: "Membership", zh: "会员尊享" },
    { href: "/membership#offers", en: "Offers", zh: "优惠" },
  ];
  const consoleName = (r: string) => (r === "admin" ? t("Admin console", "总后台") : r === "partner" ? t("Partner back office", "加盟商后台") : t("Staff workspace", "员工工作台"));
  const roleName = (r: string) => (r === "admin" ? t("Super admin", "超级管理员") : r === "partner" ? t("Partner", "加盟商") : r === "staff" ? t("Staff", "员工") : t("Member", "会员"));
  const acct = [
    { href: "/account", I: Crown, l: t("Member centre", "会员中心") },
    { href: "/account?tab=bookings", I: CalendarDays, l: t("My bookings", "我的预约") },
    { href: "/account?tab=wallet", I: Wallet, l: t("Cards & coupons", "卡券钱包") },
    { href: "/account?tab=messages", I: MessageSquare, l: t("Messages", "消息") },
    { href: "/account?tab=profile", I: Settings2, l: t("Profile & password", "资料与密码") },
  ];
  const logout = signOut;
  const Av = ({ size }: { size: number }) =>
    user?.avatar ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={user.avatar} alt="" style={{ width: size, height: size }} className="rounded-full object-cover ring-2 ring-gold/50" />
    ) : (
      <span style={{ width: size, height: size }} className="rounded-full bg-gold text-white grid place-items-center font-display text-lg">{user?.name?.[0]}</span>
    );

  return (
    <header onMouseLeave={() => setMega(false)} className={`${dash ? "sticky" : "fixed"} top-0 inset-x-0 z-50 transition-all duration-500 ${overlay ? "bg-gradient-to-b from-ink/50 to-transparent text-white" : "bg-ivory/95 backdrop-blur-xl text-ink shadow-[0_1px_0_rgba(176,141,87,.18)]"}`}>
      <div className={`mx-auto max-w-7xl px-4 sm:px-5 flex items-center justify-between gap-3 transition-all ${dash ? "h-16" : overlay ? "h-20 sm:h-24" : "h-[72px]"}`}>
        <Link href="/" className="flex flex-col leading-none notranslate shrink-0" translate="no">
          <span className="font-display text-[21px] sm:text-[28px] tracking-[.16em] sm:tracking-[.22em]">LUMIÈRE</span>
          <span className={`text-[11px] tracking-[.3em] sm:tracking-[.5em] mt-1 ${overlay ? "text-white/70" : "text-gold-dark"}`}>DUBAI · LADIES SALON</span>
        </Link>
        <nav className="hidden lg:flex items-center gap-6 xl:gap-7 text-[11.5px] tracking-[.2em] uppercase">
          <button onMouseEnter={() => setMega(true)} onClick={() => setMega(!mega)} className="relative group py-2 flex items-center gap-1 uppercase tracking-[.2em]">
            {t("Services", "服务项目")}<ChevronDown size={13} className={`transition ${mega ? "rotate-180" : ""}`} />
            <span className={`absolute left-0 -bottom-0.5 h-px bg-gold transition-all ${mega ? "w-full" : "w-0 group-hover:w-full"}`} />
          </button>
          {nav.map((n) => (
            <Link key={n.href} href={n.href} onMouseEnter={() => setMega(false)} className="relative group py-2 whitespace-nowrap">
              {t(n.en, n.zh)}
              <span className={`absolute left-0 -bottom-0.5 h-px bg-gold transition-all ${path === n.href ? "w-full" : "w-0 group-hover:w-full"}`} />
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <LangMenu light={overlay} compact />
          {user && <NotificationCenter light={overlay} />}
          {user ? (
            <div className="relative" ref={menuRef}>
              <button data-testid="account-menu" aria-label="My account" onClick={() => setMenu(!menu)} className={`flex items-center gap-2 rounded-full border p-1 lg:pr-3 transition ${overlay ? "border-white/30 hover:bg-white/10" : "border-gold/30 hover:bg-cream"}`}>
                <Av size={30} />
                <span className="hidden lg:flex flex-col items-start leading-none">
                  <span className="text-[11px] tracking-[.2em] uppercase opacity-70">{roleName(user.role)}</span>
                  <span className="text-xs mt-0.5 max-w-[90px] truncate notranslate" translate="no">{user.name.split(" ")[0]}</span>
                </span>
                <ChevronDown size={13} className={`hidden lg:block transition ${menu ? "rotate-180" : ""}`} />
              </button>
              {menu && (
                <div className="absolute right-0 mt-3 w-64 card p-2 text-ink slide-in z-[90]">
                  <div className="px-3 py-3 border-b hairline mb-1 flex items-center gap-3">
                    <Av size={40} />
                    <div className="min-w-0"><div className="font-medium text-sm truncate notranslate" translate="no">{user.name}</div><div className="text-[11px] tracking-widest uppercase text-gold">{roleName(user.role)}</div></div>
                  </div>
                  {user.role !== "customer" && (
                    <Link href={ROLE_HOME[user.role]} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-ink text-white text-sm mb-1"><LayoutDashboard size={15} className="text-gold-light" />{consoleName(user.role)}<ArrowRight size={13} className="ml-auto" /></Link>
                  )}
                  {acct.map((a) => <Link key={a.href} href={a.href} className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-cream text-sm"><a.I size={15} className="text-gold" />{a.l}</Link>)}
                  <button onClick={logout} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-cream text-sm text-left border-t hairline mt-1 pt-3"><LogOut size={15} className="text-stone-400" />{t("Sign out", "退出登录")}</button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Link href="/login" data-testid="signin-link" className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] tracking-[.12em] uppercase whitespace-nowrap transition ${overlay ? "border-white/30 hover:bg-white/10" : "border-gold/30 hover:bg-cream"}`}>
                <UserRound size={15} strokeWidth={1.6} />{t("Sign in", "登录")}
              </Link>
              <Link href="/login?mode=register" data-testid="register-link" className="btn btn-gold btn-sm">{t("Register", "注册")}</Link>
            </div>
          )}
          <Link href="/book" className="btn btn-gold btn-sm hidden sm:inline-flex">{t("Book now", "立即预约")}</Link>
          <button className="lg:hidden p-2" onClick={() => setOpen(true)} aria-label="Menu"><Menu /></button>
        </div>
      </div>

      {/* mega menu */}
      {mega && (
        <div className="hidden lg:block absolute inset-x-0 top-full bg-ivory text-ink border-t border-gold/15 shadow-2xl slide-in">
          <div className="mx-auto max-w-7xl px-5 py-8 grid grid-cols-[1fr_300px] gap-10">
            <div className="grid grid-cols-4 gap-3">
              {CATEGORIES.map((c) => (
                <Link key={c.slug} href={`/services?cat=${c.slug}`} className="group flex items-center gap-3 rounded-2xl p-2 hover:bg-white transition">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={px(c.img, 160)} alt="" className="h-14 w-14 rounded-xl object-cover" />
                  <div className="min-w-0"><div className="font-display text-lg leading-tight group-hover:text-gold-dark">{lang === "zh" ? c.zh : c.en}</div><div className="text-[11px] text-stone-400 truncate">{lang === "zh" ? c.tagZh : c.tagEn}</div></div>
                </Link>
              ))}
            </div>
            <Link href="/services" className="relative rounded-3xl overflow-hidden group min-h-[220px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={px(7750114, 600)} alt="" className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 to-ink/10" />
              <div className="absolute bottom-0 p-6 text-white">
                <div className="eyebrow text-gold-light">{t("Full menu", "完整菜单")}</div>
                <div className="font-display text-2xl mt-1">{t("105 treatments, priced in AED", "105 个项目 · AED 计价")}</div>
                <div className="text-xs mt-3 flex items-center gap-1 tracking-widest uppercase">{t("Explore", "查看")} <ArrowRight size={13} /></div>
              </div>
            </Link>
          </div>
        </div>
      )}

      {/* mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-[80] bg-ivory text-ink flex flex-col slide-in">
          <div className="flex items-center justify-between px-5 h-[72px] border-b border-gold/15 shrink-0">
            <span className="font-display text-2xl tracking-[.22em] notranslate" translate="no">LUMIÈRE</span>
            <div className="flex items-center gap-3"><LangMenu /><button onClick={() => setOpen(false)} aria-label="Close"><X /></button></div>
          </div>
          <div className="flex-1 overflow-auto px-6 py-5">
            {user ? (
              <div className="card p-4 mb-4">
                <div className="flex items-center gap-3"><Av size={44} /><div className="min-w-0"><div className="font-medium truncate notranslate" translate="no">{user.name}</div><div className="text-[11px] tracking-widest uppercase text-gold">{roleName(user.role)}</div></div></div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {user.role !== "customer" && <Link href={ROLE_HOME[user.role]} className="btn btn-dark btn-sm col-span-2"><LayoutDashboard size={13} />{consoleName(user.role)}</Link>}
                  <Link href="/account" className="btn btn-outline btn-sm">{t("Member centre", "会员中心")}</Link>
                  <Link href="/account?tab=bookings" className="btn btn-outline btn-sm">{t("My bookings", "我的预约")}</Link>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2 mb-4"><Link href="/login" className="btn btn-dark"><UserRound size={14} />{t("Sign in", "登录")}</Link><Link href="/login?mode=register" className="btn btn-gold">{t("Register", "注册")}</Link></div>
                <div className="text-xs text-stone-500 mb-4 text-center">{t("Members, staff and partners — one entrance", "会员、员工、加盟商统一入口")}</div>
              </>
            )}
            <button onClick={() => setMobCat(!mobCat)} className="w-full flex items-center justify-between py-4 border-b border-gold/10 font-display text-3xl">{t("Services", "服务项目")}<ChevronDown className={`transition ${mobCat ? "rotate-180" : ""}`} /></button>
            {mobCat && (
              <div className="grid grid-cols-2 gap-2 py-4">
                {CATEGORIES.map((c) => (
                  <Link key={c.slug} href={`/services?cat=${c.slug}`} className="flex items-center gap-2 rounded-xl bg-white p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={px(c.img, 100)} alt="" className="h-10 w-10 rounded-lg object-cover" /><span className="text-xs">{lang === "zh" ? c.zh : c.en}</span>
                  </Link>
                ))}
              </div>
            )}
            {nav.map((n) => <Link key={n.href} href={n.href} className="block py-4 border-b border-gold/10 font-display text-3xl">{t(n.en, n.zh)}</Link>)}
            <Link href="/join" className="block py-4 border-b border-gold/10 font-display text-3xl">{t("Become a partner", "加盟合作")}</Link>
            <div className="mt-6 space-y-3 text-sm text-stone-500">
              <div className="flex items-center gap-2"><Home size={15} className="text-gold" />Boulevard Plaza, Downtown Dubai</div>
              <div className="flex items-center gap-2"><Phone size={15} className="text-gold" />+971 50 111 0001</div>
            </div>
            {user && <button onClick={logout} className="mt-6 flex items-center gap-2 text-sm text-stone-500"><LogOut size={15} />{t("Sign out", "退出登录")}</button>}
          </div>
          <div className="p-5 border-t border-gold/15 shrink-0"><Link href="/book" className="btn btn-gold w-full">{t("Book now", "立即预约")}</Link></div>
        </div>
      )}
    </header>
  );
}
