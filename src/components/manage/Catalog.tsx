"use client";
import { useState } from "react";
import { Plus, Pencil, Trash2, Home, Search } from "lucide-react";
import { useLang } from "../LangProvider";
import { ImageUpload, Modal } from "../ui";
import { ask } from "../dialog";
import { CATEGORIES, aed, catName } from "@/lib/utils";
import { useAct, type ServiceRow, type BannerRow } from "./common";

export function ServicesPanel({ services }: { services: ServiceRow[] }) {
  const { t, lang } = useLang();
  const { act, busy } = useAct();
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Partial<ServiceRow> | null>(null);
  const list = services.filter((s) => (!cat || s.category === cat) && (!q || `${s.nameEn} ${s.nameZh}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative"><Search size={14} className="absolute left-3 top-3 text-stone-400" /><input className="input pl-8 w-56" placeholder={t("Search…", "搜索…")} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="input w-auto" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">{t("All categories", "全部分类")}</option>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{lang === "zh" ? c.zh : c.en}</option>)}</select>
        <span className="text-xs text-stone-500">{list.length} {t("services", "项")}</span>
        <button onClick={() => setEdit({ category: cat || "hair", nameEn: "", nameZh: "", price: 100, duration: 60, home: true, popular: false, active: true, image: "", descEn: "", descZh: "" })} className="btn btn-gold btn-sm ml-auto"><Plus size={13} />{t("Add service", "新增项目")}</button>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {list.map((s) => (
          <div key={s.id} className={`card overflow-hidden ${!s.active ? "opacity-40" : ""}`}>
            <div className="relative h-32">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {s.image && <img src={s.image} alt="" className="h-full w-full object-cover" />}
              <div className="absolute top-2 left-2 flex gap-1">{s.popular && <span className="chip bg-gold text-white">★</span>}{s.home && <span className="chip bg-white/90"><Home size={10} /></span>}</div>
            </div>
            <div className="p-4">
              <div className="text-[11px] uppercase tracking-wider text-gold">{catName(s.category, lang)}</div>
              <div className="font-medium leading-tight mt-1">{lang === "zh" ? s.nameZh : s.nameEn}</div>
              <div className="flex justify-between items-center mt-2 text-sm"><span className="text-gold-dark font-medium">{aed(s.price)}</span><span className="text-xs text-stone-400">{s.duration} min</span></div>
              <div className="flex gap-1 mt-3">
                <button onClick={() => setEdit({ ...s })} className="btn btn-outline btn-sm flex-1"><Pencil size={12} />{t("Edit", "编辑")}</button>
                {s.active && <button onClick={() => ask(t("Deactivate this service?", "下架此项目？"), true).then((ok) => { if (ok) act({ action: "service.delete", id: s.id }); })} className="btn btn-outline btn-sm"><Trash2 size={12} /></button>}
              </div>
            </div>
          </div>
        ))}
      </div>
      {edit && (
        <Modal wide title={edit.id ? t("Edit service", "编辑项目") : t("New service", "新增项目")} onClose={() => setEdit(null)}>
          <div className="space-y-4">
            <ImageUpload value={edit.image || ""} onChange={(v) => setEdit({ ...edit, image: v })} />
            <div className="grid sm:grid-cols-2 gap-4">
              <div><span className="label">Name (EN)</span><input className="input" value={edit.nameEn || ""} onChange={(e) => setEdit({ ...edit, nameEn: e.target.value })} /></div>
              <div><span className="label">名称（中文）</span><input className="input" value={edit.nameZh || ""} onChange={(e) => setEdit({ ...edit, nameZh: e.target.value })} /></div>
              <div><span className="label">{t("Category", "分类")}</span><select className="input" value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{lang === "zh" ? c.zh : c.en}</option>)}</select></div>
              <div className="grid grid-cols-2 gap-2"><div><span className="label">{t("Price AED", "价格 AED")}</span><input type="number" className="input" value={edit.price ?? 0} onChange={(e) => setEdit({ ...edit, price: Number(e.target.value) })} /></div><div><span className="label">{t("Minutes (time limit)", "时长（限时）")}</span><input type="number" className="input" value={edit.duration ?? 60} onChange={(e) => setEdit({ ...edit, duration: Number(e.target.value) })} /></div></div>
              <div><span className="label">Description (EN)</span><textarea className="input" rows={2} value={edit.descEn || ""} onChange={(e) => setEdit({ ...edit, descEn: e.target.value })} /></div>
              <div><span className="label">描述（中文）</span><textarea className="input" rows={2} value={edit.descZh || ""} onChange={(e) => setEdit({ ...edit, descZh: e.target.value })} /></div>
            </div>
            <div className="flex gap-6 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" checked={!!edit.home} onChange={(e) => setEdit({ ...edit, home: e.target.checked })} />{t("Available at home", "可上门")}</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={!!edit.popular} onChange={(e) => setEdit({ ...edit, popular: e.target.checked })} />{t("Signature (homepage)", "招牌（首页展示）")}</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={edit.active !== false} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} />{t("Active", "上架")}</label>
            </div>
            <button disabled={busy} onClick={async () => { const r = await act({ action: "service.save", ...edit }); if (r.ok) setEdit(null); }} className="btn btn-gold w-full">{t("Save", "保存")}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export function BannersPanel({ banners }: { banners: BannerRow[] }) {
  const { t } = useLang();
  const { act, busy } = useAct();
  const [edit, setEdit] = useState<Partial<BannerRow> | null>(null);
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center"><p className="text-sm text-stone-500">{t("Homepage hero carousel — drag order with the sort number.", "首页轮播图 —— 通过排序号调整顺序。")}</p><button onClick={() => setEdit({ image: "", titleEn: "", titleZh: "", subEn: "", subZh: "", link: "/book", sort: banners.length + 1, active: true })} className="btn btn-gold btn-sm"><Plus size={13} />{t("Add slide", "新增轮播")}</button></div>
      <div className="grid md:grid-cols-2 gap-5">
        {banners.map((b) => (
          <div key={b.id} className={`card overflow-hidden ${!b.active ? "opacity-50" : ""}`}>
            <div className="relative h-48">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={b.image} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-ink/80 to-transparent p-5 flex flex-col justify-end text-white"><div className="text-[11px] tracking-widest text-gold-light">#{b.sort}</div><div className="font-display text-2xl">{b.titleEn}</div><div className="text-xs text-white/70">{b.titleZh}</div></div>
            </div>
            <div className="p-3 flex gap-2"><button onClick={() => setEdit({ ...b })} className="btn btn-outline btn-sm flex-1"><Pencil size={12} />{t("Edit", "编辑")}</button><button onClick={() => ask(t("Delete this slide?", "删除这张轮播图？"), true).then((ok) => { if (ok) act({ action: "banner.delete", id: b.id }); })} className="btn btn-outline btn-sm"><Trash2 size={12} /></button></div>
          </div>
        ))}
      </div>
      {edit && (
        <Modal wide title={t("Carousel slide", "轮播图")} onClose={() => setEdit(null)}>
          <div className="space-y-4">
            <ImageUpload value={edit.image || ""} onChange={(v) => setEdit({ ...edit, image: v })} />
            <div className="grid sm:grid-cols-2 gap-4">
              <div><span className="label">Title (EN)</span><input className="input" value={edit.titleEn || ""} onChange={(e) => setEdit({ ...edit, titleEn: e.target.value })} /></div>
              <div><span className="label">标题（中文）</span><input className="input" value={edit.titleZh || ""} onChange={(e) => setEdit({ ...edit, titleZh: e.target.value })} /></div>
              <div><span className="label">Subtitle (EN)</span><input className="input" value={edit.subEn || ""} onChange={(e) => setEdit({ ...edit, subEn: e.target.value })} /></div>
              <div><span className="label">副标题（中文）</span><input className="input" value={edit.subZh || ""} onChange={(e) => setEdit({ ...edit, subZh: e.target.value })} /></div>
              <div><span className="label">{t("Link", "链接")}</span><input className="input" value={edit.link || ""} onChange={(e) => setEdit({ ...edit, link: e.target.value })} /></div>
              <div><span className="label">{t("Sort", "排序")}</span><input type="number" className="input" value={edit.sort ?? 0} onChange={(e) => setEdit({ ...edit, sort: Number(e.target.value) })} /></div>
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.active !== false} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} />{t("Visible", "显示")}</label>
            <button disabled={busy} onClick={async () => { const r = await act({ action: "banner.save", ...edit }); if (r.ok) setEdit(null); }} className="btn btn-gold w-full">{t("Save", "保存")}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export function SettingsPanel({ settings }: { settings: Record<string, string> }) {
  const { t } = useLang();
  const { act, busy } = useAct();
  const [s, setS] = useState({ commission_default: "20", staff_commission: "30", home_fee: "50", free_home_over: "300", vat: "5", min_home_order: "150", platform_whatsapp: "", ...settings });
  const [applyAll, setApplyAll] = useState(false);
  const F = ({ k, l, suf }: { k: keyof typeof s; l: string; suf?: string }) => (
    <div><span className="label">{l}</span><div className="flex items-center gap-2"><input className="input" value={s[k]} onChange={(e) => setS({ ...s, [k]: e.target.value })} />{suf && <span className="text-sm text-stone-500">{suf}</span>}</div></div>
  );
  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="card p-6 space-y-4">
        <h3 className="font-display text-2xl">{t("Commission", "佣金设置")}</h3>
        {F({ k: "commission_default", l: t("Default platform commission on partners", "默认平台对合作方抽佣"), suf: "%" })}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={applyAll} onChange={(e) => setApplyAll(e.target.checked)} />{t("Apply to all salons & freelancers now", "立即应用到所有门店与自由职业者")}</label>
        {F({ k: "staff_commission", l: t("Default staff commission", "默认员工提成"), suf: "%" })}
        <p className="text-xs text-stone-400">{t("Per-partner rates can be set in Partners; per-staff rates in Staff.", "每个合作方可在“合作方”单独设置；每位员工可在“员工”单独设置。")}</p>
      </div>
      <div className="card p-6 space-y-4">
        <h3 className="font-display text-2xl">{t("Checkout", "结算设置")}</h3>
        {F({ k: "home_fee", l: t("Home visit fee", "上门费"), suf: "AED" })}
        {F({ k: "free_home_over", l: t("Free home visit over", "满额免上门费"), suf: "AED" })}
        {F({ k: "vat", l: "VAT", suf: "%" })}
        {F({ k: "platform_whatsapp", l: t("Platform WhatsApp", "平台 WhatsApp") })}
      </div>
      <button disabled={busy} onClick={() => act({ action: "settings.save", ...s, applyAll })} className="btn btn-gold lg:col-span-2">{t("Save settings", "保存设置")}</button>
    </div>
  );
}
