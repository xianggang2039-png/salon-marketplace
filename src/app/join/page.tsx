"use client";
import { useState } from "react";
import { Store, User, CheckCircle2, TrendingUp, CalendarCheck, Clock, Package } from "lucide-react";
import { useLang } from "@/components/LangProvider";
import { AREAS, CATEGORIES, post, px } from "@/lib/utils";
import PhoneInput from "@/components/PhoneInput";

export default function JoinPage() {
  const { t, lang, enter } = useLang();
  const [f, setF] = useState({ type: "salon", businessName: "", name: "", email: "", phone: "+971 ", password: "", area: AREAS[0], address: "", tradeLicense: "", description: "", offersHome: true, offersStore: true, skills: [] as string[] });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr("");
    const r = await post<{ redirect: string; token: string; userId: number }>("/api/auth", { action: "apply", ...f, skills: f.skills.join(",") });
    setBusy(false);
    if (!r.ok) return setErr(r.error || "Error");
    await enter(r.token, r.userId, r.redirect);
  };
  return (
    <div className="pt-[72px]">
      <section className="relative py-24 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={px(7195809, 1920)} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-ink/75" />
        <div className="relative mx-auto max-w-7xl px-6 text-white grid lg:grid-cols-2 gap-12">
          <div>
            <div className="eyebrow text-gold-light">{t("Lumière Partners", "Lumière 合作伙伴")}</div>
            <h1 className="font-display text-6xl mt-4">{t("Grow with Dubai's premium beauty platform", "与迪拜高端美容平台共同成长")}</h1>
            <div className="mt-10 space-y-5">
              {[[CalendarCheck, t("Instant bookings & lock-screen job alerts", "即时订单与息屏派单提醒")], [Clock, t("Clock in/out or fixed shifts for your team", "团队上下班打卡或固定排班")], [TrendingUp, t("Transparent commission & daily earnings", "透明佣金与每日收入")], [Package, t("Stock in/out & warehouse management", "出入库与仓库管理")]].map(([I, l], k) => {
                const Ico = I as typeof Clock;
                return <div key={k} className="flex items-center gap-4"><span className="h-11 w-11 rounded-full border border-gold/50 grid place-items-center text-gold-light"><Ico size={18} /></span><span className="text-lg font-light">{l as string}</span></div>;
              })}
            </div>
          </div>
          <form onSubmit={submit} className="bg-white text-ink rounded-3xl p-8 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[["salon", Store, t("Salon / Spa", "沙龙 / 水疗")], ["freelancer", User, t("Independent artist", "独立美容师")]].map(([k, I, l]) => {
                const Ico = I as typeof Store;
                return <button type="button" key={k as string} onClick={() => setF({ ...f, type: k as string })} className={`rounded-2xl border p-4 text-left ${f.type === k ? "border-gold bg-gold/5" : "border-stone-200"}`}><Ico className="text-gold" size={20} /><div className="mt-2 text-sm font-medium">{l as string}</div></button>;
              })}
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><span className="label">{f.type === "salon" ? t("Salon name", "门店名称") : t("Brand / display name", "品牌 / 展示名")}</span><input className="input" required value={f.businessName} onChange={(e) => setF({ ...f, businessName: e.target.value })} /></div>
              <div><span className="label">{t("Your name", "您的姓名")}</span><input className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
              <div><span className="label">{t("Email", "邮箱")}</span><input type="email" className="input" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
              <div><span className="label">WhatsApp</span><PhoneInput required value={f.phone} onChange={(v) => setF({ ...f, phone: v })} /></div>
              <div><span className="label">{t("Password", "密码")}</span><input type="password" minLength={6} className="input" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
              <div><span className="label">{t("Area", "区域")}</span><select className="input" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
            </div>
            <div><span className="label">{t("Address", "地址")}</span><input className="input" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></div>
            <div><span className="label">{t("Trade licence / permit no.", "营业执照 / 许可证号")}</span><input className="input" value={f.tradeLicense} onChange={(e) => setF({ ...f, tradeLicense: e.target.value })} /></div>
            <div>
              <span className="label">{t("Specialities", "擅长项目")}</span>
              <div className="flex flex-wrap gap-2">{CATEGORIES.map((c) => <button type="button" key={c.slug} onClick={() => setF({ ...f, skills: f.skills.includes(c.slug) ? f.skills.filter((x) => x !== c.slug) : [...f.skills, c.slug] })} className={`chip border ${f.skills.includes(c.slug) ? "bg-ink text-white border-ink" : "border-stone-200"}`}>{lang === "zh" ? c.zh : c.en}</button>)}</div>
            </div>
            {f.type === "salon" && (
              <div className="flex gap-6 text-sm">
                <label className="flex items-center gap-2"><input type="checkbox" checked={f.offersStore} onChange={(e) => setF({ ...f, offersStore: e.target.checked })} />{t("In-salon", "到店服务")}</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={f.offersHome} onChange={(e) => setF({ ...f, offersHome: e.target.checked })} />{t("Home service", "上门服务")}</label>
              </div>
            )}
            {err && <div className="text-sm text-rose">{err}</div>}
            <button disabled={busy} className="btn btn-gold w-full"><CheckCircle2 size={15} />{busy ? "…" : t("Submit application", "提交申请")}</button>
            <p className="text-xs text-stone-400 text-center">{t("Our partnerships team reviews applications within 24 hours.", "合作团队将在 24 小时内审核。")}</p>
          </form>
        </div>
      </section>
    </div>
  );
}
