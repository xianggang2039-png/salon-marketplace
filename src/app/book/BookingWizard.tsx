"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "@/components/L";
import { Home, Store, Check, Clock, Star, MapPin, CreditCard, Banknote, Wallet, Ticket, ChevronRight, ChevronLeft, Plus, Minus, Sparkles, CheckCircle2, Smartphone, AlertCircle, UserRound, X, ShieldCheck } from "lucide-react";
import { useLang } from "@/components/LangProvider";
import { AREAS, CATEGORIES, aed, post, px, todayDubai } from "@/lib/utils";
import PhoneInput from "@/components/PhoneInput";

type Svc = { id: number; category: string; nameEn: string; nameZh: string; price: number; duration: number; image: string; home: boolean; descEn: string; descZh: string };
type P = { id: number; name: string; type: string; area: string; address: string; image: string; offersHome: boolean; offersStore: boolean; openTime: string; closeTime: string; rating: number; online: boolean };
type M = { id: number; name: string; avatar: string; title: string; skills: string; partnerId: number | null; rating: number; onDuty: boolean };
type Q = { subtotal: number; homeFee: number; discount: number; vat: number; vatRate: number; total: number; cardPaid: number; due: number; couponOk: boolean; couponMsg: string; cardMsg: string; duration: number };

const pad = (n: number) => String(n).padStart(2, "0");

export default function BookingWizard(props: {
  services: Svc[]; partners: P[]; team: M[]; user: { id: number; name: string; address: string; area: string; phone: string } | null;
  cards: { id: number; name: string; type: string; balance: number; sessions: number; code: string }[]; coupons: { code: string; title: string }[];
  settings: { homeFee: number; freeOver: number; vat: number };
  initial: { type: string; service: number; services: number[]; partner: number; staff: number; cat: string; date: string; time: string; step: number; area: string; address: string; notes: string; coupon: string; pay: string };
}) {
  const { t, lang, enter } = useLang();
  const init = props.initial;
  const initSvc = props.services.find((s) => s.id === init.service);
  const initPartner = props.partners.find((p) => p.id === init.partner);
  const topRef = useRef<HTMLDivElement>(null);
  // a selection can arrive in the address (hero widget, or returning from sign-in at checkout)
  const initCart = (init.services.length ? init.services : initSvc ? [initSvc.id] : []).filter((id) => props.services.some((s) => s.id === id));
  const [step, setStep] = useState(() => (init.step >= 1 && initCart.length ? (init.step >= 2 && initPartner ? (init.step >= 3 && init.time ? 3 : 2) : 1) : 0));
  const [type, setType] = useState<"store" | "home">(
    init.type === "home" || init.type === "store" ? (init.type as "store" | "home") : initSvc && !initSvc.home ? "store" : initPartner && !initPartner.offersStore ? "home" : "store"
  );
  const [cat, setCat] = useState(init.cat || initSvc?.category || props.services.find((s) => s.id === initCart[0])?.category || "hair");
  const [cart, setCart] = useState<number[]>(initCart);
  const [partnerId, setPartnerId] = useState<number>(initPartner ? initPartner.id : 0);
  const [staffId, setStaffId] = useState<number>(init.staff || 0);
  const [date, setDate] = useState(init.date && init.date >= todayDubai() ? init.date : todayDubai());
  const [time, setTime] = useState(init.time || "");
  const [area, setArea] = useState(init.area || props.user?.area || AREAS[0]);
  const [address, setAddress] = useState(init.address || props.user?.address || "");
  const [notes, setNotes] = useState(init.notes || "");
  const [coupon, setCoupon] = useState(init.coupon || "");
  const [cardId, setCardId] = useState<number | null>(null);
  const [pay, setPay] = useState<string>(init.pay || "card");
  const [q, setQ] = useState<Q | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [nudge, setNudge] = useState(false);
  const [done, setDone] = useState<string>("");
  const [auth, setAuth] = useState({ mode: "login", name: "", email: "", phone: "+971 ", password: "" });

  const nm = (s: { nameEn: string; nameZh: string }) => (lang === "zh" ? s.nameZh : s.nameEn);
  const items = cart.map((id) => props.services.find((s) => s.id === id)).filter((x): x is Svc => !!x);
  const svcList = props.services.filter((s) => s.category === cat && (type === "store" || s.home));
  const partnersOk = props.partners.filter((p) => (type === "home" ? p.offersHome : p.offersStore));
  const partner = props.partners.find((p) => p.id === partnerId);
  const neededSkills = Array.from(new Set(items.map((i) => i.category)));
  const artists = props.team.filter((m) => m.partnerId === partnerId && (neededSkills.length === 0 || neededSkills.some((s) => m.skills.split(",").includes(s))));
  const userId = props.user?.id || 0;

  /* keep selections valid when the visit type changes */
  useEffect(() => {
    if (type === "home") {
      setCart((c) => { const n = c.filter((id) => props.services.find((s) => s.id === id)?.home); return n.length === c.length ? c : n; });
      setPay((p) => (p === "salon" ? "cash" : p));
    } else setPay((p) => (p === "cash" ? "salon" : p));
  }, [type, props.services]);
  useEffect(() => { if (partner && !(type === "home" ? partner.offersHome : partner.offersStore)) { setPartnerId(0); setStaffId(0); } }, [type, partner]);
  useEffect(() => { if (userId && props.user) { setAddress((a) => a || props.user!.address || ""); if (!init.area && props.user.area) setArea(props.user.area); setErr(""); } }, [userId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (step === 3 && !time) setStep(2); }, [step, time]);

  /* live price quote */
  useEffect(() => {
    const h = setTimeout(async () => {
      const r = await post<{ quote: Q }>("/api/bookings", { action: "quote", serviceIds: cart, type, couponCode: coupon, cardId });
      if (r.ok) setQ(r.quote);
    }, 200);
    return () => clearTimeout(h);
  }, [cart, type, coupon, cardId, userId]);

  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => new Date(Date.now() + 4 * 3600000 + i * 86400000).toISOString().slice(0, 10)), []);
  const slotsFor = useCallback((d: string) => {
    const open = type === "home" ? "08:00" : partner?.openTime || "10:00";
    const close = type === "home" ? "23:30" : partner?.closeTime || "22:00";
    const lead = new Date(Date.now() + 4 * 3600000 + 60 * 60000); // 60 min notice, Dubai time
    const today = todayDubai();
    const leadDay = lead.toISOString().slice(0, 10);
    const leadHM = lead.toISOString().slice(11, 16);
    const out: string[] = [];
    let [h, m] = open.split(":").map(Number);
    for (let guard = 0; guard < 60; guard++) {
      const s = `${pad(h)}:${pad(m)}`;
      if (s >= close || h > 23) break;
      if (d > today || (d === today && leadDay === today && s > leadHM)) out.push(s);
      m += 30; if (m >= 60) { h++; m = 0; }
    }
    return out;
  }, [type, partner]);
  const slots = useMemo(() => slotsFor(date), [slotsFor, date]);
  /* if the chosen day is fully gone (late evening), jump to the next day that has slots */
  useEffect(() => {
    if (slotsFor(date).length) return;
    const nd = days.find((d) => slotsFor(d).length);
    if (nd && nd !== date) { setDate(nd); setTime(""); }
  }, [slotsFor, date, days]);
  useEffect(() => { if (time && !slots.includes(time)) setTime(""); }, [slots, time]);

  const toggle = (id: number) => setCart((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  const goto = (n: number) => { setStep(n); setErr(""); setNudge(false); requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })); };

  /* what is still missing on the current step */
  const block =
    step === 0 ? (items.length ? "" : t("Select at least one treatment to continue", "请先选择至少一个项目"))
    : step === 1 ? (partnerId ? "" : type === "home" ? t("Choose who should come to you", "请选择上门服务方") : t("Choose a salon to continue", "请先选择门店"))
    : step === 2 ? (!time ? t("Choose a time slot", "请选择时间段") : type === "home" && address.trim().length < 4 ? t("Enter your address", "请填写服务地址") : "")
    : !props.user ? (!auth.email.trim() || auth.password.length < 6 || (auth.mode === "register" && !auth.name.trim()) ? t("Enter your details to sign in (password 6+ characters)", "请填写登录信息（密码至少 6 位）") : "")
    : "";

  const doAuth = async () => {
    setBusy(true); setErr("");
    const r = await post<{ token: string; userId: number }>("/api/auth", { action: auth.mode, ...auth });
    if (!r.ok) { setBusy(false); return setErr(r.error || "Error"); }
    // come back to this checkout signed in, with the whole selection preserved in the address
    const qs = new URLSearchParams({ type, services: cart.join(","), partner: String(partnerId), staff: String(staffId), date, time, area, address, notes, coupon, pay, step: "3" });
    await enter(r.token, r.userId, `/book?${qs.toString()}`);
  };
  const confirm = async () => {
    setBusy(true); setErr("");
    const r = await post<{ code: string }>("/api/bookings", { action: "create", serviceIds: cart, type, partnerId, staffId: staffId || null, date, time, area, address, notes, couponCode: coupon, cardId, paymentMethod: pay });
    setBusy(false);
    if (!r.ok) return setErr(r.error || "Error");
    setDone(r.code);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const primary = () => {
    if (busy) return;
    if (block) { setNudge(true); setTimeout(() => setNudge(false), 2600); return; }
    if (step < 3) return goto(step + 1);
    if (!props.user) return doAuth();
    return confirm();
  };

  if (done) {
    return (
      <div className="pt-28 pb-24 min-h-screen bg-gradient-to-b from-cream to-ivory">
        <div className="mx-auto max-w-xl px-6 text-center">
          <div className="h-20 w-20 mx-auto rounded-full bg-gold grid place-items-center text-white pulse-ring"><CheckCircle2 size={38} /></div>
          <div className="eyebrow mt-8">{t("Booking received", "预约成功")}</div>
          <h1 className="font-display text-5xl mt-3">{t("See you soon, beautiful", "期待与您相见")}</h1>
          <div className="card p-6 mt-8 text-left space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-stone-500">{t("Reference", "预约编号")}</span><span className="font-mono tracking-widest notranslate" translate="no">{done}</span></div>
            <div className="flex justify-between gap-4"><span className="text-stone-500">{t("Treatments", "项目")}</span><span className="text-right">{items.map(nm).join(" + ")}</span></div>
            <div className="flex justify-between"><span className="text-stone-500">{t("When", "时间")}</span><span>{date} · {time}</span></div>
            <div className="flex justify-between gap-4"><span className="text-stone-500">{t("Where", "地点")}</span><span className="text-right">{type === "home" ? `${address}${address.includes(area) ? "" : `, ${area}`}` : partner?.name}</span></div>
            <div className="flex justify-between font-medium pt-2 border-t hairline"><span>{t("Total", "合计")}</span><span>{aed(q?.total)}</span></div>
          </div>
          <p className="text-sm text-stone-500 mt-6">{t("You'll receive live notifications when your artist is confirmed, departs, arrives and starts.", "美容师确认、出发、到达与开始服务时，您将收到实时通知。")}</p>
          <div className="flex gap-3 justify-center mt-8"><Link href="/account?tab=bookings" className="btn btn-dark">{t("Track my booking", "查看我的预约")}</Link><Link href="/" className="btn btn-outline">{t("Home", "首页")}</Link></div>
        </div>
      </div>
    );
  }

  const steps = [t("Treatments", "选择项目"), t("Salon & artist", "门店与美容师"), t("Date & place", "时间与地点"), t("Checkout", "结算")];
  const primaryLabel = step < 3 ? t("Next", "下一步") : !props.user ? (auth.mode === "login" ? t("Sign in & continue", "登录并继续") : t("Register & continue", "注册并继续")) : pay === "card" || pay === "apple" ? t("Confirm & pay", "确认并支付") : t("Confirm booking", "确认预约");
  const groups: [string, string[]][] = [[t("Morning", "上午"), slots.filter((s) => s < "12:00")], [t("Afternoon", "下午"), slots.filter((s) => s >= "12:00" && s < "17:00")], [t("Evening", "晚上"), slots.filter((s) => s >= "17:00")]];

  return (
    <div className="pt-[72px] min-h-screen bg-[#f7f3ed] pb-32">
      <div className="relative h-44 sm:h-52 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={type === "home" ? "/images/home-service.jpg" : px(7750114, 1920)} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-ink/65" />
        <div className="relative mx-auto max-w-7xl px-5 h-full flex flex-col justify-center text-white">
          <div className="eyebrow text-gold-light">{t("Reserve", "预约")} · {t(`Step ${step + 1} of 4`, `第 ${step + 1} / 4 步`)}</div>
          <h1 className="font-display text-4xl sm:text-5xl mt-2">{type === "home" ? t("Book a home visit", "预约上门服务") : t("Book in salon", "预约到店")}</h1>
        </div>
      </div>

      {/* stepper */}
      <div ref={topRef} className="sticky top-[72px] z-30 bg-ivory/95 backdrop-blur border-b hairline scroll-mt-[72px]">
        <div className="mx-auto max-w-7xl px-4 sm:px-5 py-3 flex items-center gap-1 sm:gap-2">
          {steps.map((s, i) => (
            <button key={s} disabled={i > step} onClick={() => goto(i)} className={`flex items-center gap-2 flex-1 sm:flex-none rounded-full px-2 sm:px-3.5 py-2 min-h-[40px] sm:min-h-0 text-xs transition ${i === step ? "bg-ink text-white" : i < step ? "bg-gold/15 text-gold-dark" : "text-stone-400"}`}>
              <span className={`h-5 w-5 rounded-full grid place-items-center text-[11px] shrink-0 ${i === step ? "bg-gold text-white" : i < step ? "bg-gold text-white" : "bg-stone-200 text-stone-500"}`}>{i < step ? <Check size={11} /> : i + 1}</span>
              <span className={`truncate ${i === step ? "" : "hidden sm:inline"}`}>{s}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-5 py-8 grid lg:grid-cols-[1fr_380px] gap-8">
        <div className="min-w-0">
          {/* ---------------- step 1: treatments ---------------- */}
          {step === 0 && (
            <div>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-7">
                {([["store", Store, t("In salon", "到店服务"), t("Visit one of our salons", "前往门店享受")], ["home", Home, t("At home", "上门服务"), t(`Free visit over AED ${props.settings.freeOver}`, `满 AED ${props.settings.freeOver} 免上门费`)]] as const).map(([k, I, a, b]) => (
                  <button key={k} onClick={() => setType(k)} className={`card p-4 sm:p-5 text-left flex items-center gap-3 sm:gap-4 transition ${type === k ? "ring-2 ring-gold" : ""}`}>
                    <span className={`h-11 w-11 sm:h-12 sm:w-12 rounded-full grid place-items-center shrink-0 ${type === k ? "bg-gold text-white" : "bg-cream text-gold"}`}><I size={20} /></span>
                    <div className="min-w-0"><div className="font-display text-xl sm:text-2xl leading-tight">{a}</div><div className="text-[11px] sm:text-xs text-stone-500">{b}</div></div>
                  </button>
                ))}
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
                {CATEGORIES.map((c) => {
                  const n = items.filter((i) => i.category === c.slug).length;
                  return (
                    <button key={c.slug} onClick={() => setCat(c.slug)} className={`shrink-0 flex items-center gap-2 pr-4 pl-1 py-1 rounded-full border ${cat === c.slug ? "bg-ink text-white border-ink" : "bg-white border-gold/20"}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={px(c.img, 100)} alt="" className="h-8 w-8 rounded-full object-cover" /><span className="text-xs whitespace-nowrap">{lang === "zh" ? c.zh : c.en}</span>
                      {n > 0 && <span className="h-4 min-w-4 px-1 rounded-full bg-gold text-white text-[11px] grid place-items-center">{n}</span>}
                    </button>
                  );
                })}
              </div>
              <div className="grid sm:grid-cols-2 gap-3 sm:gap-4 mt-5">
                {svcList.map((s) => {
                  const on = cart.includes(s.id);
                  return (
                    <button key={s.id} onClick={() => toggle(s.id)} className={`card overflow-hidden flex text-left transition ${on ? "ring-2 ring-gold" : "hover:shadow-xl"}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.image.replace("w=800", "w=300")} alt="" className="w-24 sm:w-28 min-h-28 object-cover shrink-0" />
                      <div className="p-3.5 sm:p-4 flex-1 min-w-0">
                        <div className="font-display text-lg sm:text-xl leading-tight">{nm(s)}</div>
                        <div className="text-[11px] text-stone-400 mt-1 flex items-center gap-1"><Clock size={11} />{s.duration} {t("min", "分钟")}</div>
                        <div className="flex items-center justify-between mt-2.5"><span className="text-gold-dark font-medium">{aed(s.price)}</span><span className={`h-8 w-8 rounded-full grid place-items-center ${on ? "bg-gold text-white" : "bg-cream text-ink"}`}>{on ? <Check size={15} /> : <Plus size={15} />}</span></div>
                      </div>
                    </button>
                  );
                })}
                {!svcList.length && <div className="text-sm text-stone-500 card p-6 sm:col-span-2">{t("These treatments are salon-only.", "该类项目仅限到店。")} <button onClick={() => setType("store")} className="text-gold-dark underline">{t("Switch to In salon", "切换到店服务")}</button></div>}
              </div>
            </div>
          )}

          {/* ---------------- step 2: salon & artist ---------------- */}
          {step === 1 && (
            <div className="space-y-8">
              <div>
                <h3 className="font-display text-3xl mb-4">{type === "home" ? t("Who should come to you?", "选择上门服务方") : t("Choose your salon", "选择门店")}</h3>
                <div className="grid md:grid-cols-2 gap-3 sm:gap-4">
                  {partnersOk.map((p) => (
                    <button key={p.id} onClick={() => { setPartnerId(p.id); if (p.id !== partnerId) setStaffId(0); }} className={`card overflow-hidden text-left flex relative ${partnerId === p.id ? "ring-2 ring-gold" : ""}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image || px(7195800, 400)} alt="" className="w-28 sm:w-32 object-cover shrink-0" />
                      <div className="p-4 min-w-0">
                        <div className="text-[11px] tracking-widest uppercase text-gold">{p.type === "hq" ? t("Flagship", "旗舰店") : p.type === "freelancer" ? t("Independent artist", "独立美容师") : t("Partner salon", "合作门店")}</div>
                        <div className="font-display text-xl leading-tight mt-0.5 notranslate" translate="no">{p.name}</div>
                        <div className="text-xs text-stone-500 mt-1 flex items-start gap-1"><MapPin size={11} className="mt-0.5 shrink-0" />{type === "home" ? `${t("Serves", "服务")} ${p.area} ${t("& nearby", "及周边")}` : `${p.address}, ${p.area}`}</div>
                        <div className="text-xs mt-2 flex items-center gap-2"><Star size={11} className="fill-gold text-gold" />{p.rating}<span className="text-stone-400">· {p.openTime}–{p.closeTime}</span></div>
                      </div>
                      {partnerId === p.id && <span className="absolute top-3 right-3 h-6 w-6 rounded-full bg-gold text-white grid place-items-center"><Check size={13} /></span>}
                    </button>
                  ))}
                </div>
              </div>
              {partnerId > 0 && (
                <div>
                  <h3 className="font-display text-3xl mb-1">{t("Preferred artist", "指定美容师")}</h3>
                  <p className="text-sm text-stone-500 mb-4">{t("Optional — leave on “Any available” for the fastest confirmation.", "可选 —— 选择“任意可用”可最快确认。")}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
                    <button onClick={() => setStaffId(0)} className={`card p-4 text-center ${staffId === 0 ? "ring-2 ring-gold" : ""}`}>
                      <div className="h-20 w-20 mx-auto rounded-full bg-gradient-to-br from-gold-light to-gold grid place-items-center text-white"><Sparkles /></div>
                      <div className="mt-3 text-sm font-medium">{t("Any available", "任意可用")}</div><div className="text-[11px] text-stone-400">{t("Fastest confirmation", "最快确认")}</div>
                    </button>
                    {artists.map((m) => (
                      <button key={m.id} onClick={() => setStaffId(m.id)} className={`card p-4 text-center ${staffId === m.id ? "ring-2 ring-gold" : ""}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={m.avatar || px(3993458, 200)} alt="" className="h-20 w-20 mx-auto rounded-full object-cover" />
                        <div className="mt-3 text-sm font-medium notranslate" translate="no">{m.name}</div>
                        <div className="text-[11px] text-gold uppercase tracking-wider">{m.title}</div>
                        <div className="text-[11px] mt-1 flex items-center justify-center gap-1"><Star size={10} className="fill-gold text-gold" />{m.rating} {m.onDuty && <span className="text-emerald-600">· {t("On duty", "在岗")}</span>}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ---------------- step 3: date & place ---------------- */}
          {step === 2 && (
            <div className="space-y-8">
              <div>
                <h3 className="font-display text-3xl mb-4">{t("Pick a date", "选择日期")}</h3>
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
                  {days.map((d) => {
                    const dt = new Date(d + "T12:00:00Z");
                    const none = !slotsFor(d).length;
                    return (
                      <button key={d} disabled={none} onClick={() => { setDate(d); setTime(""); }} className={`shrink-0 w-16 py-3 rounded-2xl text-center border transition ${date === d ? "bg-ink text-white border-ink" : none ? "bg-stone-100 text-stone-300 border-transparent" : "bg-white border-gold/20 hover:border-gold"}`}>
                        <div className="text-[11px] uppercase tracking-wider opacity-70">{d === todayDubai() ? t("Today", "今天") : dt.toLocaleDateString(lang === "zh" ? "zh-CN" : "en-GB", { weekday: "short", timeZone: "UTC" })}</div>
                        <div className="num text-2xl">{dt.getUTCDate()}</div>
                        <div className="text-[11px] opacity-70">{dt.toLocaleDateString(lang === "zh" ? "zh-CN" : "en-GB", { month: "short", timeZone: "UTC" })}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <h3 className="font-display text-3xl mb-4">{t("Pick a time", "选择时间")} <span className="text-sm font-sans text-stone-400">· {t("Dubai time", "迪拜时间")}</span></h3>
                {groups.filter(([, g]) => g.length).map(([label, g]) => (
                  <div key={label} className="mb-4">
                    <div className="text-[11px] tracking-[.2em] uppercase text-stone-400 mb-2">{label}</div>
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                      {g.map((s) => <button key={s} onClick={() => setTime(s)} className={`py-2.5 rounded-xl text-sm border transition ${time === s ? "bg-gold text-white border-gold" : "bg-white border-gold/20 hover:border-gold"}`}>{s}</button>)}
                    </div>
                  </div>
                ))}
                {!slots.length && <div className="text-sm text-stone-400">{t("No more slots on this day — please choose another date.", "当天已无可约时段，请选择其他日期。")}</div>}
              </div>
              {type === "home" ? (
                <div className="card p-5 sm:p-6 space-y-4">
                  <h3 className="font-display text-2xl flex items-center gap-2"><MapPin size={18} className="text-gold" />{t("Your address", "服务地址")}</h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div><span className="label">{t("Area", "区域")}</span><select className="input" value={area} onChange={(e) => setArea(e.target.value)}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
                    <div><span className="label">{t("Building / villa, unit", "楼宇 / 别墅、门牌")} *</span><input className={`input ${nudge && address.trim().length < 4 ? "!border-rose" : ""}`} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Marina Gate 2, Apt 1804" /></div>
                  </div>
                  <div><span className="label">{t("Notes for your artist", "备注")}</span><textarea className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t("Parking, gate code, allergies…", "停车、门禁、过敏情况…")} /></div>
                </div>
              ) : (
                <div className="card p-5 sm:p-6 space-y-3">
                  <h3 className="font-display text-2xl flex items-center gap-2"><Store size={18} className="text-gold" /><span className="notranslate" translate="no">{partner?.name}</span></h3>
                  <div className="text-sm text-stone-500 flex items-start gap-2"><MapPin size={14} className="text-gold mt-0.5 shrink-0" />{partner?.address}, {partner?.area}</div>
                  <div><span className="label">{t("Notes", "备注")}</span><textarea className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t("Anything we should know?", "有什么需要我们提前了解的吗？")} /></div>
                </div>
              )}
            </div>
          )}

          {/* ---------------- step 4: checkout ---------------- */}
          {step === 3 && (
            <div className="space-y-5">
              {!props.user ? (
                <div className="card p-5 sm:p-6">
                  <h3 className="font-display text-3xl flex items-center gap-2"><UserRound size={22} className="text-gold" />{t("Sign in to confirm", "登录以确认预约")}</h3>
                  <p className="text-sm text-stone-500 mt-1">{t("Your selection is saved — sign in or create an account to finish.", "您的选择已保留 —— 登录或注册即可完成预约。")}</p>
                  <div className="flex gap-1 bg-cream rounded-full p-1 mt-4 max-w-xs">{(["login", "register"] as const).map((m) => <button key={m} onClick={() => { setAuth({ ...auth, mode: m }); setErr(""); }} className={`flex-1 py-2 rounded-full text-xs tracking-wider ${auth.mode === m ? "bg-ink text-white" : ""}`}>{m === "login" ? t("Sign in", "登录") : t("New here? Register", "新用户注册")}</button>)}</div>
                  <div className="grid sm:grid-cols-2 gap-3 mt-4">
                    {auth.mode === "register" && <div><span className="label">{t("Full name", "姓名")}</span><input className="input" value={auth.name} onChange={(e) => setAuth({ ...auth, name: e.target.value })} /></div>}
                    {auth.mode === "register" && <div><span className="label">WhatsApp</span><PhoneInput value={auth.phone} onChange={(v) => setAuth({ ...auth, phone: v })} /></div>}
                    <div><span className="label">{t("Email", "邮箱")}</span><input className="input" type="email" autoComplete="email" value={auth.email} onChange={(e) => setAuth({ ...auth, email: e.target.value })} /></div>
                    <div><span className="label">{t("Password", "密码")}</span><input className="input" type="password" value={auth.password} onChange={(e) => setAuth({ ...auth, password: e.target.value })} onKeyDown={(e) => e.key === "Enter" && primary()} /></div>
                  </div>
                  <button onClick={primary} disabled={busy} className="btn btn-gold mt-5 w-full sm:w-auto">{busy ? "…" : primaryLabel}</button>
                </div>
              ) : (
                <>
                  <div className="card p-4 flex items-center gap-3 text-sm"><span className="h-9 w-9 rounded-full bg-gold/15 grid place-items-center text-gold-dark"><ShieldCheck size={17} /></span><div><div className="font-medium">{t("Booking as", "预约人")} <span className="notranslate" translate="no">{props.user.name}</span></div><div className="text-xs text-stone-500">{props.user.phone || t("Add your WhatsApp in Profile for live updates", "在个人资料中添加 WhatsApp 以接收实时通知")}</div></div></div>
                  <div className="card p-5 sm:p-6">
                    <h3 className="font-display text-2xl flex items-center gap-2"><Ticket size={18} className="text-gold" />{t("Coupon", "优惠券")}</h3>
                    <div className="flex gap-2 mt-4">
                      <input className="input uppercase notranslate" translate="no" placeholder="WELCOME15" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase().trim())} />
                      {coupon && <button onClick={() => setCoupon("")} className="btn btn-outline !px-3" aria-label="Clear"><X size={14} /></button>}
                    </div>
                    {coupon && q && <div className={`text-xs mt-2 ${q.couponOk ? "text-emerald-600" : "text-rose"}`}>{q.couponOk ? `✓ ${q.couponMsg} (−${aed(q.discount)})` : q.couponMsg}</div>}
                    <div className="flex flex-wrap gap-2 mt-3">
                      {[...props.coupons, { code: "WELCOME15", title: t("15% off first booking", "首单 85 折") }].map((c) => <button key={c.code} onClick={() => setCoupon(c.code)} className={`chip border border-dashed ${coupon === c.code ? "bg-gold text-white border-gold" : "border-gold text-gold-dark"}`}><span className="notranslate" translate="no">{c.code}</span> · {c.title}</button>)}
                    </div>
                  </div>
                  {props.cards.length > 0 && (
                    <div className="card p-5 sm:p-6">
                      <h3 className="font-display text-2xl flex items-center gap-2"><Wallet size={18} className="text-gold" />{t("Member card", "会员卡")}</h3>
                      <div className="grid sm:grid-cols-2 gap-3 mt-4">
                        <button onClick={() => setCardId(null)} className={`rounded-2xl border p-4 text-left text-sm ${cardId === null ? "border-gold bg-gold/5" : "border-stone-200"}`}>{t("Don't use a card", "不使用会员卡")}</button>
                        {props.cards.map((c) => (
                          <button key={c.id} onClick={() => setCardId(c.id)} className={`rounded-2xl p-4 text-left text-white bg-gradient-to-br from-gold to-gold-dark ${cardId === c.id ? "ring-4 ring-ink/25" : "opacity-75"}`}>
                            <div className="text-[11px] tracking-[.25em] opacity-80 notranslate" translate="no">{c.code}</div><div className="font-display text-xl">{c.name}</div>
                            <div className="text-sm">{c.type === "value" ? aed(c.balance) : `${c.sessions} ${t("sessions left", "次剩余")}`}</div>
                          </button>
                        ))}
                      </div>
                      {q?.cardMsg && <div className="text-xs text-rose mt-2">{q.cardMsg}</div>}
                    </div>
                  )}
                  {(q?.due ?? 1) > 0 ? (
                    <div className="card p-5 sm:p-6">
                      <h3 className="font-display text-2xl">{t("Payment", "支付方式")}</h3>
                      <div className="grid sm:grid-cols-3 gap-3 mt-4">
                        {[["card", CreditCard, t("Card", "银行卡")], ["apple", Smartphone, "Apple Pay"], type === "home" ? ["cash", Banknote, t("Cash to artist", "现金付给美容师")] : ["salon", Store, t("Pay at salon", "到店支付")]].map(([k, I, l]) => {
                          const Ico = I as typeof CreditCard;
                          return <button key={k as string} onClick={() => setPay(k as string)} className={`rounded-2xl border p-4 flex items-center gap-3 text-sm text-left ${pay === k ? "border-gold bg-gold/5 ring-1 ring-gold" : "border-stone-200"}`}><Ico size={18} className="text-gold shrink-0" />{l as string}{pay === k && <Check size={14} className="ml-auto text-gold-dark" />}</button>;
                        })}
                      </div>
                      {pay === "card" && (
                        <div className="grid grid-cols-6 gap-3 mt-4">
                          <input className="input col-span-6" inputMode="numeric" placeholder="4242 4242 4242 4242" />
                          <input className="input col-span-3" placeholder="MM / YY" />
                          <input className="input col-span-3" placeholder="CVC" />
                        </div>
                      )}
                      <p className="text-[11px] text-stone-400 mt-3">{pay === "cash" ? t("Your artist will record the cash received when the job is completed.", "美容师完成服务后会登记实收现金。") : pay === "salon" ? t("Pay at the front desk after your treatment.", "服务结束后在前台支付。") : t("Demo checkout — no real charge is made.", "演示结算 —— 不会实际扣款。")}</p>
                    </div>
                  ) : (
                    <div className="card p-5 text-sm text-emerald-700 bg-emerald-50 border-emerald-200 flex items-center gap-2"><CheckCircle2 size={16} />{t("Fully covered by your member card — nothing more to pay.", "已由会员卡全额支付，无需再付款。")}</div>
                  )}
                </>
              )}
              {err && <div className="text-sm text-rose bg-rose/10 rounded-xl px-4 py-3 flex items-start gap-2"><AlertCircle size={16} className="shrink-0 mt-0.5" />{err}</div>}
            </div>
          )}
        </div>

        {/* ---------------- summary ---------------- */}
        <aside className={`lg:sticky lg:top-36 self-start card p-5 sm:p-6 ${step === 3 ? "order-first lg:order-none" : ""}`}>
          <div className="eyebrow">{t("Your booking", "预约摘要")}</div>
          <div className="mt-4 space-y-3">
            {items.length === 0 && <div className="text-sm text-stone-400">{t("No treatments selected yet", "尚未选择项目")}</div>}
            {items.map((s) => (
              <div key={s.id} className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.image.replace("w=800", "w=160")} alt="" className="h-12 w-12 rounded-xl object-cover" />
                <div className="flex-1 min-w-0"><div className="text-sm truncate">{nm(s)}</div><div className="text-[11px] text-stone-400">{s.duration} {t("min", "分钟")}</div></div>
                <div className="text-sm whitespace-nowrap">{aed(s.price)}</div>
                <button onClick={() => toggle(s.id)} className="text-stone-300 hover:text-rose" aria-label="Remove"><Minus size={14} /></button>
              </div>
            ))}
          </div>
          {(partner || time) && (
            <div className="mt-5 pt-5 border-t hairline text-sm space-y-1.5">
              <div className="flex justify-between gap-3"><span className="text-stone-500">{t("Type", "方式")}</span><span>{type === "home" ? t("Home visit", "上门服务") : t("In salon", "到店")}</span></div>
              {partner && <div className="flex justify-between gap-3"><span className="text-stone-500 whitespace-nowrap">{t("With", "服务方")}</span><span className="text-right notranslate" translate="no">{partner.name}{staffId ? ` · ${props.team.find((m) => m.id === staffId)?.name}` : ""}</span></div>}
              {time && <div className="flex justify-between gap-3"><span className="text-stone-500">{t("When", "时间")}</span><span>{date} · {time}</span></div>}
              {type === "home" && address && step >= 2 && <div className="flex justify-between gap-3"><span className="text-stone-500 whitespace-nowrap">{t("Where", "地点")}</span><span className="text-right">{address}{address.includes(area) ? "" : `, ${area}`}</span></div>}
            </div>
          )}
          {q && items.length > 0 && (
            <div className="mt-5 pt-5 border-t hairline text-sm space-y-1.5">
              <div className="flex justify-between"><span className="text-stone-500">{t("Subtotal", "小计")} · {q.duration} {t("min", "分钟")}</span><span>{aed(q.subtotal)}</span></div>
              {type === "home" && <div className="flex justify-between"><span className="text-stone-500">{t("Home visit fee", "上门费")}</span><span className={q.homeFee ? "" : "text-emerald-600"}>{q.homeFee ? aed(q.homeFee) : t("Free", "免费")}</span></div>}
              {q.discount > 0 && <div className="flex justify-between text-emerald-600"><span>{t("Discount", "优惠")}</span><span>−{aed(q.discount)}</span></div>}
              <div className="flex justify-between"><span className="text-stone-500">VAT {q.vatRate}%</span><span>{aed(q.vat)}</span></div>
              <div className="flex justify-between font-display text-2xl pt-2"><span>{t("Total", "合计")}</span><span>{aed(q.total)}</span></div>
              {q.cardPaid > 0 && <><div className="flex justify-between text-gold-dark"><span>{t("Member card", "会员卡支付")}</span><span>−{aed(q.cardPaid)}</span></div><div className="flex justify-between font-medium"><span>{t("Due now", "应付")}</span><span>{aed(q.due)}</span></div></>}
              {type === "home" && q.homeFee > 0 && <div className="text-[11px] text-gold-dark bg-gold/10 rounded-lg px-3 py-2 mt-2">{t(`Add AED ${Math.max(0, Math.ceil(props.settings.freeOver - q.subtotal))} more for a free home visit (orders of AED ${props.settings.freeOver}+).`, `再加 AED ${Math.max(0, Math.ceil(props.settings.freeOver - q.subtotal))} 即可免上门费（订单满 AED ${props.settings.freeOver}）。`)}</div>}
            </div>
          )}
        </aside>
      </div>

      {/* ---------------- always-visible action bar ---------------- */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t hairline shadow-[0_-12px_40px_-20px_rgba(26,21,18,.35)]" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-5 py-3 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className={`text-[11px] sm:text-xs truncate flex items-center gap-1 transition ${block ? (nudge ? "text-rose font-medium" : "text-stone-500") : "text-emerald-700"}`}>
              {block ? <><AlertCircle size={12} className="shrink-0" />{block}</> : <><Check size={12} className="shrink-0" />{items.length} {t("treatment(s)", "个项目")} · {q?.duration || 0} {t("min", "分钟")}{time ? ` · ${date.slice(5)} ${time}` : ""}</>}
            </div>
            <div className="num text-2xl sm:text-3xl leading-tight">{aed(step === 3 ? q?.due ?? q?.total : q?.total)}</div>
          </div>
          {step > 0 && <button onClick={() => goto(step - 1)} className="btn btn-outline !px-3 sm:!px-5" aria-label="Back"><ChevronLeft size={15} /><span className="hidden sm:inline">{t("Back", "上一步")}</span></button>}
          <button data-testid="book-next" onClick={primary} className={`btn btn-gold !px-5 sm:!px-8 !py-3.5 ${nudge ? "animate-pulse" : ""}`}>{busy ? "…" : primaryLabel}{step < 3 && <ChevronRight size={15} />}</button>
        </div>
      </div>
    </div>
  );
}
