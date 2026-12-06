"use client";
import { useState } from "react";
import Link from "@/components/L";
import { Plus, Pencil, KeyRound, Power, Search, MessageSquare, Star, CheckCircle2, XCircle } from "lucide-react";
import { useLang } from "../LangProvider";
import { Avatar, Empty, ImageUpload, Modal, MultiImageUpload, WaButton } from "../ui";
import { toast } from "../dialog";
import { AREAS, CATEGORIES, aed } from "@/lib/utils";
import { useAct, type UserRow, type PartnerRow } from "./common";
import PhoneInput from "../PhoneInput";

type Kind = "customer" | "staff";

export function PeoplePanel({ users, partners, kind, isAdmin, base, stats }: { users: UserRow[]; partners: PartnerRow[]; kind: Kind; isAdmin: boolean; base: string; stats?: Record<number, { n: number; spend: number; com?: number }> }) {
  const { t, lang } = useLang();
  const { act, busy } = useAct();
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Partial<UserRow> & { password?: string } | null>(null);
  const [pw, setPw] = useState<{ id: number; name: string; password: string } | null>(null);
  const list = users.filter((u) => !q || `${u.name} ${u.email} ${u.phone} ${u.title}`.toLowerCase().includes(q.toLowerCase()));
  const blank: Partial<UserRow> & { password?: string } = kind === "customer"
    ? { role: "customer", name: "", email: "", phone: "+971 ", tier: "Silver", points: 0, area: "", address: "", notes: "", password: "123456", avatar: "" }
    : { role: "staff", name: "", email: "", phone: "+971 ", title: "", skills: "", partnerId: partners[0]?.id, workStart: "10:00", workEnd: "22:00", autoShift: false, password: "123456", avatar: "", bio: "", commissionRate: null };

  const save = async () => { const r = await act({ action: "user.save", ...edit }); if (r.ok) setEdit(null); };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[220px]"><Search size={14} className="absolute left-3 top-3 text-stone-400" /><input className="input pl-8" placeholder={t("Search name, email, phone…", "搜索姓名、邮箱、电话…")} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <button onClick={() => setEdit(blank)} className="btn btn-gold"><Plus size={14} />{kind === "customer" ? t("Add client", "新增客户") : t("Add staff", "新增员工")}</button>
      </div>
      <div className="card overflow-x-auto">
        <table className="tbl">
          <thead><tr><th>{t("Name", "姓名")}</th><th>{t("Contact", "联系方式")}</th>{kind === "customer" ? <><th>{t("Tier / points", "等级 / 积分")}</th><th>{t("Visits / spend", "到访 / 消费")}</th><th>{t("Area", "区域")}</th></> : <><th>{t("Partner", "所属")}</th><th>{t("Shift", "班次")}</th><th>{t("Commission", "佣金")}</th><th>{t("Jobs / earned", "单数 / 佣金")}</th></>}<th>{t("Status", "状态")}</th><th></th></tr></thead>
          <tbody>
            {list.map((u) => (
              <tr key={u.id} className={!u.active ? "opacity-50" : ""}>
                <td><div className="flex items-center gap-3"><Avatar src={u.avatar} name={u.name} size={38} /><div><div className="font-medium">{u.name}</div><div className="text-[11px] text-stone-400">{u.title || u.email}</div></div></div></td>
                <td><div className="text-xs">{u.phone}</div><div className="flex gap-1 mt-1"><WaButton phone={u.phone} small /><Link href={`${base}?tab=messages&with=${u.id}`} aria-label={`Chat with ${u.name}`} className="chip bg-cream"><MessageSquare size={10} />{t("Chat", "聊天")}</Link></div></td>
                {kind === "customer" ? (
                  <><td><span className="chip bg-gold/10 text-gold-dark">{u.tier}</span><div className="text-xs mt-1">{u.points.toLocaleString()} pts</div></td><td>{stats?.[u.id]?.n || 0} · {aed(stats?.[u.id]?.spend || 0)}</td><td className="text-xs">{u.area}</td></>
                ) : (
                  <><td className="text-xs max-w-[140px] truncate">{partners.find((p) => p.id === u.partnerId)?.name || "—"}</td><td className="text-xs">{u.onDuty ? <span className="chip bg-emerald-50 text-emerald-700">● {t("On duty", "在岗")}</span> : <span className="chip bg-stone-100 text-stone-500">{t("Off", "下班")}</span>}<div className="text-stone-400 mt-1">{u.autoShift ? `${u.workStart}–${u.workEnd}` : t("Manual", "手动打卡")}</div></td><td>{u.commissionRate ?? t("default", "默认")}{u.commissionRate !== null ? "%" : ""}</td><td className="text-xs">{stats?.[u.id]?.n || 0} · {aed(stats?.[u.id]?.com || 0)}</td></>
                )}
                <td>{u.active ? <span className="chip bg-emerald-50 text-emerald-700">{t("Active", "正常")}</span> : <span className="chip bg-stone-100">{t("Disabled", "停用")}</span>}</td>
                <td className="whitespace-nowrap">
                  <button title="Edit" onClick={() => setEdit({ ...u })} className="p-2 rounded-full hover:bg-cream"><Pencil size={14} /></button>
                  <button title="Reset password" onClick={() => setPw({ id: u.id, name: u.name, password: "" })} className="p-2 rounded-full hover:bg-cream"><KeyRound size={14} /></button>
                  <button title="Enable/disable" onClick={() => act({ action: "user.toggle", id: u.id })} className="p-2 rounded-full hover:bg-cream"><Power size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <Empty text={t("No records", "暂无记录")} />}
      </div>

      {edit && (
        <Modal wide title={edit.id ? t("Edit", "编辑") + ` · ${edit.name}` : kind === "customer" ? t("New client", "新增客户") : t("New staff", "新增员工")} onClose={() => setEdit(null)}>
          <div className="space-y-4">
            <ImageUpload value={edit.avatar || ""} onChange={(v) => setEdit({ ...edit, avatar: v })} round />
            {kind === "staff" && (
              <div className="rounded-2xl bg-cream/70 p-4 space-y-3">
                <div><div className="text-sm font-medium">{t("Photo gallery", "照片相册")}</div><div className="text-[11px] text-stone-500">{t("Extra photos shown on the homepage artist rail and salon page", "额外照片，显示在首页美容师横向栏与门店页")}</div></div>
                <MultiImageUpload value={edit.photos || ""} onChange={(v) => setEdit({ ...edit, photos: v })} />
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.showOnHome !== false} onChange={(e) => setEdit({ ...edit, showOnHome: e.target.checked })} />{t("Push to homepage", "推送到首页展示")}</label>
              </div>
            )}
            <div className="grid sm:grid-cols-2 gap-4">
              <div><span className="label">{t("Name", "姓名")}</span><input className="input" value={edit.name || ""} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></div>
              <div><span className="label">{t("Email (login)", "邮箱（登录）")}</span><input className="input" value={edit.email || ""} onChange={(e) => setEdit({ ...edit, email: e.target.value })} /></div>
              <div><span className="label">WhatsApp</span><PhoneInput value={edit.phone || ""} onChange={(v) => setEdit({ ...edit, phone: v })} /></div>
              {!edit.id && <div><span className="label">{t("Initial password", "初始密码")}</span><input className="input" value={edit.password || ""} onChange={(e) => setEdit({ ...edit, password: e.target.value })} /></div>}
              {kind === "customer" ? (
                <>
                  <div><span className="label">{t("Area", "区域")}</span><select className="input" value={edit.area || ""} onChange={(e) => setEdit({ ...edit, area: e.target.value })}><option value="">—</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
                  <div><span className="label">{t("Birthday", "生日")}</span><input type="date" className="input" value={edit.birthday || ""} onChange={(e) => setEdit({ ...edit, birthday: e.target.value })} /></div>
                  {isAdmin && <div><span className="label">{t("Tier", "会员等级")}</span><select className="input" value={edit.tier || "Silver"} onChange={(e) => setEdit({ ...edit, tier: e.target.value })}>{["Silver", "Gold", "Platinum", "Black"].map((x) => <option key={x}>{x}</option>)}</select></div>}
                  {isAdmin && <div><span className="label">{t("Points", "积分")}</span><input type="number" className="input" value={edit.points ?? 0} onChange={(e) => setEdit({ ...edit, points: Number(e.target.value) })} /></div>}
                  <div className="sm:col-span-2"><span className="label">{t("Address", "地址")}</span><input className="input" value={edit.address || ""} onChange={(e) => setEdit({ ...edit, address: e.target.value })} /></div>
                </>
              ) : (
                <>
                  <div><span className="label">{t("Title", "职位")}</span><input className="input" value={edit.title || ""} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></div>
                  {isAdmin && <div><span className="label">{t("Partner / salon", "所属门店")}</span><select className="input" value={edit.partnerId || ""} onChange={(e) => setEdit({ ...edit, partnerId: Number(e.target.value) })}>{partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>}
                  <div><span className="label">{t("Personal commission % (blank = default)", "个人佣金 %（空=默认）")}</span><input type="number" className="input" value={edit.commissionRate ?? ""} onChange={(e) => setEdit({ ...edit, commissionRate: e.target.value === "" ? null : Number(e.target.value) })} /></div>
                  <div className="grid grid-cols-2 gap-2"><div><span className="label">{t("Start", "上班")}</span><input type="time" className="input" value={edit.workStart || "10:00"} onChange={(e) => setEdit({ ...edit, workStart: e.target.value })} /></div><div><span className="label">{t("End", "下班")}</span><input type="time" className="input" value={edit.workEnd || "22:00"} onChange={(e) => setEdit({ ...edit, workEnd: e.target.value })} /></div></div>
                  <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={!!edit.autoShift} onChange={(e) => setEdit({ ...edit, autoShift: e.target.checked })} />{t("Fixed schedule (auto clock in/out)", "固定班次（自动上下班）")}</label>
                  <div className="sm:col-span-2"><span className="label">{t("Skills", "技能")}</span><div className="flex flex-wrap gap-2">{CATEGORIES.map((c) => { const on = (edit.skills || "").split(",").includes(c.slug); return <button type="button" key={c.slug} onClick={() => { const s = (edit.skills || "").split(",").filter(Boolean); setEdit({ ...edit, skills: (on ? s.filter((x) => x !== c.slug) : [...s, c.slug]).join(",") }); }} className={`chip border ${on ? "bg-ink text-white border-ink" : "border-stone-200"}`}>{lang === "zh" ? c.zh : c.en}</button>; })}</div></div>
                  <div className="sm:col-span-2"><span className="label">{t("Bio", "简介")}</span><textarea className="input" rows={2} value={edit.bio || ""} onChange={(e) => setEdit({ ...edit, bio: e.target.value })} /></div>
                </>
              )}
              <div className="sm:col-span-2"><span className="label">{t("Internal notes", "内部备注")}</span><textarea className="input" rows={2} value={edit.notes || ""} onChange={(e) => setEdit({ ...edit, notes: e.target.value })} /></div>
            </div>
            <button disabled={busy} onClick={save} className="btn btn-gold w-full">{t("Save", "保存")}</button>
          </div>
        </Modal>
      )}
      {pw && (
        <Modal title={`${t("Reset password", "重设密码")} · ${pw.name}`} onClose={() => setPw(null)}>
          <input className="input" placeholder={t("New password (6+ chars)", "新密码（至少6位）")} value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} />
          <button onClick={() => setPw({ ...pw, password: Math.random().toString(36).slice(2, 10) })} className="text-xs text-gold mt-2">{t("Generate random", "随机生成")}</button>
          <button onClick={async () => { const r = await act({ action: "user.password", id: pw.id, password: pw.password }, false, false); if (r.ok) { toast(t(`Password for ${pw.name} is now: ${pw.password}`, `${pw.name} 的新密码：${pw.password}`), "info"); setPw(null); } }} className="btn btn-gold w-full mt-4">{t("Reset", "重设")}</button>
        </Modal>
      )}
    </div>
  );
}

export function PartnersPanel({ partners, owners, stats }: { partners: PartnerRow[]; owners: UserRow[]; stats: Record<number, { n: number; gross: number; fee: number; staff: number }> }) {
  const { t } = useLang();
  const { act, busy } = useAct();
  const [edit, setEdit] = useState<Partial<PartnerRow> | null>(null);
  const [pw, setPw] = useState<{ id: number; name: string; password: string } | null>(null);
  const tabs = ["pending", "approved", "suspended"];
  const [st, setSt] = useState("");
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <button onClick={() => setSt("")} className={`chip px-3 py-1.5 ${!st ? "bg-ink text-white" : "bg-white border border-gold/20"}`}>{t("All", "全部")}</button>
        {tabs.map((s) => <button key={s} onClick={() => setSt(s)} className={`chip px-3 py-1.5 ${st === s ? "bg-ink text-white" : "bg-white border border-gold/20"}`}>{s} ({partners.filter((p) => p.status === s).length})</button>)}
        <button onClick={() => setEdit({ name: "", type: "salon", commissionRate: 20, offersHome: true, offersStore: true, status: "approved", openTime: "10:00", closeTime: "22:00", image: "" })} className="btn btn-gold btn-sm ml-auto"><Plus size={13} />{t("Add partner", "新增合作方")}</button>
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {partners.filter((p) => !st || p.status === st).map((p) => {
          const o = owners.find((x) => x.id === p.ownerId);
          const s = stats[p.id] || { n: 0, gross: 0, fee: 0, staff: 0 };
          return (
            <div key={p.id} className="card overflow-hidden">
              <div className="relative h-36">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.image && <img src={p.image} alt="" className="h-full w-full object-cover" />}
                <span className={`absolute top-3 left-3 chip ${p.status === "approved" ? "bg-emerald-500 text-white" : p.status === "pending" ? "bg-amber-400 text-white" : "bg-stone-500 text-white"}`}>{p.status}</span>
                <span className="absolute top-3 right-3 chip bg-white/90">{p.type}</span>
              </div>
              <div className="p-5">
                <div className="font-display text-2xl">{p.name}</div>
                <div className="text-xs text-stone-500">{p.area} · {p.address}</div>
                {o && <div className="flex items-center gap-2 mt-3 text-sm"><Avatar src={o.avatar} name={o.name} size={28} />{o.name}<WaButton phone={o.phone} small /></div>}
                <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                  <div className="bg-cream rounded-xl p-2"><div className="text-[11px] text-stone-500 uppercase">{t("Jobs", "订单")}</div><div className="font-display text-lg">{s.n}</div></div>
                  <div className="bg-cream rounded-xl p-2"><div className="text-[11px] text-stone-500 uppercase">{t("Gross", "营业额")}</div><div className="font-display text-lg">{Math.round(s.gross).toLocaleString()}</div></div>
                  <div className="bg-cream rounded-xl p-2"><div className="text-[11px] text-stone-500 uppercase">{t("Our cut", "平台抽佣")}</div><div className="font-display text-lg text-gold-dark">{Math.round(s.fee).toLocaleString()}</div></div>
                </div>
                <div className="flex items-center gap-2 mt-4">
                  <span className="text-xs text-stone-500">{t("Commission", "抽佣比例")}</span>
                  <input type="number" defaultValue={p.commissionRate} onBlur={(e) => Number(e.target.value) !== p.commissionRate && act({ action: "partner.save", id: p.id, commissionRate: e.target.value })} className="input py-1 w-20 text-sm" /><span className="text-xs">%</span>
                </div>
                {p.tradeLicense && <div className="text-[11px] text-stone-400 mt-2">{t("Licence", "执照")}: {p.tradeLicense}</div>}
                <div className="flex flex-wrap gap-2 mt-4">
                  {p.status !== "approved" && <button disabled={busy} onClick={() => act({ action: "partner.status", id: p.id, status: "approved" })} className="btn btn-gold btn-sm"><CheckCircle2 size={12} />{t("Approve", "批准")}</button>}
                  {p.status === "approved" && p.type !== "hq" && <button disabled={busy} onClick={() => act({ action: "partner.status", id: p.id, status: "suspended" })} className="btn btn-outline btn-sm"><XCircle size={12} />{t("Suspend", "暂停")}</button>}
                  <button onClick={() => setEdit({ ...p })} className="btn btn-outline btn-sm"><Pencil size={12} />{t("Edit", "编辑")}</button>
                  {o && <button onClick={() => setPw({ id: o.id, name: o.name, password: "" })} className="btn btn-outline btn-sm"><KeyRound size={12} /></button>}
                  <span className="chip bg-cream ml-auto"><Star size={10} />{p.rating}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {edit && (
        <Modal wide title={edit.id ? edit.name || "" : t("New partner", "新增合作方")} onClose={() => setEdit(null)}>
          <PartnerForm value={edit} onChange={setEdit} owners={owners} isAdmin />
          <button disabled={busy} onClick={async () => { const r = await act({ action: "partner.save", ...edit }); if (r.ok) setEdit(null); }} className="btn btn-gold w-full mt-4">{t("Save", "保存")}</button>
        </Modal>
      )}
      {pw && (
        <Modal title={`${t("Reset password", "重设密码")} · ${pw.name}`} onClose={() => setPw(null)}>
          <input className="input" value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} placeholder="******" />
          <button onClick={async () => { const r = await act({ action: "user.password", id: pw.id, password: pw.password }); if (r.ok) setPw(null); }} className="btn btn-gold w-full mt-4">{t("Reset", "重设")}</button>
        </Modal>
      )}
    </div>
  );
}

export function PartnerForm({ value, onChange, owners, isAdmin }: { value: Partial<PartnerRow>; onChange: (v: Partial<PartnerRow>) => void; owners?: UserRow[]; isAdmin?: boolean }) {
  const { t } = useLang();
  const v = value;
  return (
    <div className="space-y-4">
      <ImageUpload value={v.image || ""} onChange={(x) => onChange({ ...v, image: x })} />
      <div className="grid sm:grid-cols-2 gap-4">
        <div><span className="label">{t("Name", "名称")}</span><input className="input" value={v.name || ""} onChange={(e) => onChange({ ...v, name: e.target.value })} /></div>
        {isAdmin && <div><span className="label">{t("Type", "类型")}</span><select className="input" value={v.type || "salon"} onChange={(e) => onChange({ ...v, type: e.target.value })}><option value="salon">Salon</option><option value="freelancer">Freelancer</option><option value="hq">HQ</option></select></div>}
        <div><span className="label">{t("Area", "区域")}</span><select className="input" value={v.area || ""} onChange={(e) => onChange({ ...v, area: e.target.value })}><option value="">—</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
        <div><span className="label">{t("Phone / WhatsApp", "电话 / WhatsApp")}</span><PhoneInput value={v.phone || ""} onChange={(x) => onChange({ ...v, phone: x })} /></div>
        <div className="sm:col-span-2"><span className="label">{t("Address", "地址")}</span><input className="input" value={v.address || ""} onChange={(e) => onChange({ ...v, address: e.target.value })} /></div>
        <div><span className="label">{t("Opens", "营业开始")}</span><input type="time" className="input" value={v.openTime || "10:00"} onChange={(e) => onChange({ ...v, openTime: e.target.value })} /></div>
        <div><span className="label">{t("Closes", "营业结束")}</span><input type="time" className="input" value={v.closeTime || "22:00"} onChange={(e) => onChange({ ...v, closeTime: e.target.value })} /></div>
        {isAdmin && <div><span className="label">{t("Commission %", "抽佣 %")}</span><input type="number" className="input" value={v.commissionRate ?? 20} onChange={(e) => onChange({ ...v, commissionRate: Number(e.target.value) })} /></div>}
        {isAdmin && owners && <div><span className="label">{t("Owner account", "负责人账号")}</span><select className="input" value={v.ownerId || ""} onChange={(e) => onChange({ ...v, ownerId: Number(e.target.value) })}><option value="">—</option>{owners.map((o) => <option key={o.id} value={o.id}>{o.name} ({o.email})</option>)}</select></div>}
        <div><span className="label">{t("Trade licence", "营业执照")}</span><input className="input" value={v.tradeLicense || ""} onChange={(e) => onChange({ ...v, tradeLicense: e.target.value })} /></div>
      </div>
      <div><span className="label">{t("Description", "介绍")}</span><textarea className="input" rows={2} value={v.description || ""} onChange={(e) => onChange({ ...v, description: e.target.value })} /></div>
      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={!!v.offersStore} onChange={(e) => onChange({ ...v, offersStore: e.target.checked })} />{t("In-salon", "到店")}</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={!!v.offersHome} onChange={(e) => onChange({ ...v, offersHome: e.target.checked })} />{t("Home service", "上门")}</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={v.online !== false} onChange={(e) => onChange({ ...v, online: e.target.checked })} />{t("Accepting bookings", "接受预约")}</label>
      </div>
    </div>
  );
}
