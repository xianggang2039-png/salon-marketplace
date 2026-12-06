"use client";
import { useEffect, useState } from "react";
import Link from "@/components/L";
import { Crown, ShieldCheck, Store, Scissors, UserRound, AlertCircle } from "lucide-react";
import { useLang } from "@/components/LangProvider";
import { post, px } from "@/lib/utils";
import PhoneInput from "@/components/PhoneInput";

const DEMO = [
  { email: "customer@lumiere.ae", pw: "customer123", I: UserRound, en: "Customer", zh: "客户", toEn: "Member centre", toZh: "会员中心" },
  { email: "admin@lumiere.ae", pw: "admin123", I: ShieldCheck, en: "Super admin", zh: "超级管理员", toEn: "Admin console", toZh: "总后台" },
  { email: "partner@lumiere.ae", pw: "partner123", I: Store, en: "Partner", zh: "加盟商", toEn: "Partner back office", toZh: "加盟商后台" },
  { email: "staff@lumiere.ae", pw: "staff123", I: Scissors, en: "Staff", zh: "员工", toEn: "Staff workspace", toZh: "员工工作台" },
];

export default function LoginPage() {
  const { t, enter } = useLang();
  const [mode, setMode] = useState<"login" | "register">("login");
  useEffect(() => { if (new URLSearchParams(window.location.search).get("mode") === "register") setMode("register"); }, []);
  const [f, setF] = useState({ name: "", email: "", phone: "+971 ", password: "" });
  const [idMode, setIdMode] = useState<"email" | "phone">("email");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const signIn = async (body: Record<string, string>) => {
    setBusy(true); setErr("");
    const r = await post<{ redirect: string; token: string; userId: number }>("/api/auth", body);
    if (!r.ok) { setBusy(false); return setErr(r.error || "Error"); }
    const next = new URLSearchParams(location.search).get("next");
    // every role lands on its own console; customers may continue to where they were heading.
    // enter() uses the cookie when the browser keeps it, otherwise carries the session in the address.
    await enter(r.token, r.userId, r.redirect === "/account" && next && next.startsWith("/") ? next : r.redirect);
  };
  const submit = (e: React.FormEvent) => { e.preventDefault(); signIn({ action: mode, ...f, usePhone: idMode === "phone" ? "1" : "" }); };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 pt-[72px]">
      <div className="relative hidden lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={px(3993467, 1400)} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 to-ink/10" />
        <div className="absolute bottom-16 left-14 right-14 text-white">
          <div className="eyebrow text-gold-light flex items-center gap-2"><Crown size={13} />Lumière Privé</div>
          <h2 className="font-display text-5xl mt-3 text-balance">{t("One entrance for everyone.", "统一入口，一处登录。")}</h2>
          <p className="text-white/70 mt-4">{t("Members, staff, partner salons and the platform team all sign in here — you are taken to your own space automatically.", "会员、员工、加盟商与平台管理员都在这里登录 —— 系统会自动进入各自的后台与页面。")}</p>
          <div className="grid grid-cols-2 gap-3 mt-8 max-w-md">
            {DEMO.map((d) => <div key={d.email} className="glass rounded-2xl px-4 py-3 flex items-center gap-3"><d.I size={18} className="text-gold-light" strokeWidth={1.5} /><div><div className="text-sm">{t(d.en, d.zh)}</div><div className="text-[11px] text-white/55">→ {t(d.toEn, d.toZh)}</div></div></div>)}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center p-5 sm:p-12">
        <div className="w-full max-w-md">
          <div className="eyebrow">{mode === "login" ? t("Welcome back", "欢迎回来") : t("Join Lumière Privé", "加入 Lumière 会员")}</div>
          <h1 className="font-display text-5xl mt-3">{mode === "login" ? t("Sign in", "登录") : t("Create account", "注册账号")}</h1>
          <div className="flex gap-1 bg-cream rounded-full p-1 mt-7">
            {(["login", "register"] as const).map((m) => (
              <button key={m} onClick={() => { setMode(m); setErr(""); }} className={`flex-1 py-2 rounded-full text-xs tracking-widest uppercase ${mode === m ? "bg-ink text-white" : "text-stone-600"}`}>{m === "login" ? t("Sign in", "登录") : t("Register", "注册")}</button>
            ))}
          </div>
          <form onSubmit={submit} className="space-y-4 mt-6">
            {mode === "register" && (
              <div><span className="label">{t("Full name", "姓名")}</span><input className="input" required aria-label="Full name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            )}
            <div className="flex gap-1 bg-cream rounded-full p-1 text-xs">
              {(["email", "phone"] as const).map((k) => <button key={k} type="button" onClick={() => setIdMode(k)} data-idmode={k} className={`flex-1 py-1.5 rounded-full ${idMode === k ? "bg-white shadow text-ink" : "text-stone-500"}`}>{k === "email" ? t("Email", "邮箱") : t("Phone", "手机号")}</button>)}
            </div>
            {idMode === "email" ? (
              <div><span className="label">{t("Email", "邮箱")}</span><input type="email" name="email" autoComplete="email" aria-label="Email" className="input" required={idMode === "email"} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
            ) : (
              <div><span className="label">{t("Mobile number (with country code)", "手机号（含国家区号）")}</span><PhoneInput required value={f.phone} onChange={(v) => setF({ ...f, phone: v })} /></div>
            )}
            <div><span className="label">{t("Password", "密码")}</span><input type="password" name="password" aria-label="Password" className="input" required minLength={6} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
            {mode === "register" && idMode === "email" && <div><span className="label">{t("Mobile / WhatsApp (optional)", "手机 / WhatsApp（选填）")}</span><PhoneInput value={f.phone} onChange={(v) => setF({ ...f, phone: v })} /></div>}
            {err && <div className="text-sm text-rose bg-rose/10 rounded-lg px-3 py-2 flex items-start gap-2"><AlertCircle size={15} className="shrink-0 mt-0.5" />{err}</div>}
            <button disabled={busy} className="btn btn-gold w-full">{busy ? "…" : mode === "login" ? t("Sign in", "登录") : t("Create account & get AED 20", "注册并领取 AED 20")}</button>
          </form>

          <div className="flex items-center justify-between mt-8 text-xs">
            <Link href="/" className="tracking-widest uppercase text-gold-dark py-2">← {t("Back to home", "返回首页")}</Link>
            <Link href="/join" className="text-stone-500 underline underline-offset-4 py-2">{t("Apply as a partner salon", "申请成为加盟商")}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
