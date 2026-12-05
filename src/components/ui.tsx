"use client";
import { useRef, useState, type ReactNode } from "react";
import { X, Upload, MessageCircle } from "lucide-react";
import { useLang } from "./LangProvider";
import { STATUS, wa } from "@/lib/utils";

export function StatusBadge({ s }: { s: string }) {
  const { lang } = useLang();
  const v = STATUS[s] || { en: s, zh: s, cls: "bg-stone-100 text-stone-600 ring-stone-200" };
  return <span className={`chip ring-1 whitespace-nowrap ${v.cls}`}>{lang === "zh" ? v.zh : v.en}</span>;
}

export function Stat({ label, value, sub, icon, dark }: { label: string; value: ReactNode; sub?: ReactNode; icon?: ReactNode; dark?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 sm:p-5 min-w-0 ${dark ? "bg-ink text-white" : "card"}`}>
      <div className="flex items-center justify-between">
        <span className={`text-[10px] tracking-[.2em] uppercase ${dark ? "text-gold-light" : "text-stone-400"}`}>{label}</span>
        {icon && <span className={dark ? "text-gold-light" : "text-gold"}>{icon}</span>}
      </div>
      <div className="num text-[22px] sm:text-3xl mt-2 whitespace-nowrap">{value}</div>
      {sub && <div className={`text-xs mt-1 ${dark ? "text-white/60" : "text-stone-500"}`}>{sub}</div>}
    </div>
  );
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-[70] bg-ink/50 backdrop-blur-sm overflow-y-auto p-4 flex min-h-full items-start sm:items-center justify-center" onClick={onClose}>
      <div className={`card w-full ${wide ? "max-w-3xl" : "max-w-lg"} max-h-[85vh] overflow-auto slide-in my-auto`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gold/10 sticky top-0 bg-white z-10">
          <h3 className="font-display text-2xl">{title}</h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-cream"><X size={18} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return <label className={`block ${className}`}><span className="label">{label}</span>{children}</label>;
}

export function Empty({ text }: { text: string }) {
  return <div className="py-14 text-center text-stone-400 text-sm">{text}</div>;
}

export function Avatar({ src, name, size = 40 }: { src?: string | null; name: string; size?: number }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={name} style={{ width: size, height: size }} className="rounded-full object-cover ring-2 ring-gold/30 shrink-0" />
  ) : (
    <span style={{ width: size, height: size, fontSize: size / 2.4 }} className="rounded-full bg-gradient-to-br from-gold-light to-gold text-white grid place-items-center font-display shrink-0">{(name || "?")[0]}</span>
  );
}

export function WaButton({ phone, text, small }: { phone: string; text?: string; small?: boolean }) {
  if (!phone) return null;
  return (
    <a href={wa(phone, text)} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-1 rounded-full bg-[#25D366] text-white ${small ? "px-2.5 py-1 text-[11px]" : "px-3.5 py-1.5 text-xs"} hover:brightness-110`}>
      <MessageCircle size={small ? 12 : 14} /> WhatsApp
    </a>
  );
}

/** Upload a photo from device (auto-resized to data URL) or paste an image URL. */
export function ImageUpload({ value, onChange, round }: { value: string; onChange: (v: string) => void; round?: boolean }) {
  const { t } = useLang();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const pick = (f: File) => {
    setBusy(true);
    const img = new Image();
    const r = new FileReader();
    r.onload = () => {
      img.onload = () => {
        const max = 720;
        const sc = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = img.width * sc;
        c.height = img.height * sc;
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
        onChange(c.toDataURL("image/jpeg", 0.82));
        setBusy(false);
      };
      img.src = String(r.result);
    };
    r.readAsDataURL(f);
  };
  return (
    <div className="flex items-center gap-4">
      <div className={`h-20 w-20 ${round ? "rounded-full" : "rounded-xl"} bg-cream overflow-hidden shrink-0 ring-1 ring-gold/20`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value && <img src={value} alt="" className="h-full w-full object-cover" />}
      </div>
      <div className="flex-1 space-y-2">
        <button type="button" onClick={() => ref.current?.click()} className="btn btn-outline btn-sm"><Upload size={13} />{busy ? "…" : t("Upload photo", "上传照片")}</button>
        <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])} />
        <input className="input text-xs" placeholder={t("…or paste image URL", "…或粘贴图片链接")} value={value?.startsWith("data:") ? "" : value || ""} onChange={(e) => onChange(e.target.value)} />
      </div>
    </div>
  );
}

export function Tabs({ tabs, value, onChange }: { tabs: { k: string; l: string }[]; value: string; onChange: (k: string) => void }) {
  return (
    <div className="inline-flex rounded-full bg-cream p-1 gap-1 flex-wrap">
      {tabs.map((x) => (
        <button key={x.k} onClick={() => onChange(x.k)} className={`px-4 py-1.5 rounded-full text-xs tracking-wider transition ${value === x.k ? "bg-ink text-white" : "text-stone-600 hover:bg-white"}`}>{x.l}</button>
      ))}
    </div>
  );
}

/** Multi-photo manager: upload several device photos or paste URLs. Value is a JSON array string. */
export function MultiImageUpload({ value, onChange }: { value: string; onChange: (json: string) => void }) {
  const { t } = useLang();
  const ref = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const list: string[] = (() => { try { const a = JSON.parse(value || "[]"); return Array.isArray(a) ? a.filter((x) => typeof x === "string" && x) : []; } catch { return []; } })();
  const write = (next: string[]) => onChange(JSON.stringify(next.filter(Boolean)));
  const add = (v: string) => { if (v && !list.includes(v)) write([...list, v]); };
  const addFiles = (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    const out: string[] = [];
    let pending = files.length;
    Array.from(files).forEach((f) => {
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          const max = 900;
          const sc = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
          c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
          out.push(c.toDataURL("image/jpeg", 0.82));
          if (--pending === 0) { write([...list, ...out]); setBusy(false); }
        };
        img.onerror = () => { if (--pending === 0) { write([...list, ...out]); setBusy(false); } };
        img.src = String(r.result);
      };
      r.readAsDataURL(f);
    });
  };
  return (
    <div className="space-y-3">
      {list.length > 0 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {list.map((src, i) => (
            <div key={i} className="relative shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-20 w-20 rounded-xl object-cover border hairline" />
              <button type="button" onClick={() => write(list.filter((_, k) => k !== i))} aria-label="Remove photo" className="absolute -top-1.5 -right-1.5 h-6 w-6 rounded-full bg-rose text-white grid place-items-center shadow"><X size={12} /></button>
              {i > 0 && <button type="button" onClick={() => { const n = [...list]; const [x] = n.splice(i, 1); n.splice(i - 1, 0, x); write(n); }} aria-label="Move left" className="absolute bottom-1 left-1 h-6 w-6 rounded-full bg-white/90 grid place-items-center shadow text-[10px]">←</button>}
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2 items-center">
        <button type="button" onClick={() => ref.current?.click()} className="btn btn-outline btn-sm"><Upload size={13} />{busy ? "…" : t("Add photos", "添加照片")}</button>
        <input ref={ref} type="file" accept="image/*" multiple className="hidden" onChange={(e) => addFiles(e.target.files)} />
        <input className="input !w-48 text-xs" placeholder={t("…or paste image URL", "…或粘贴图片链接")} value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { add(url.trim()); setUrl(""); } }} />
        <button type="button" onClick={() => { add(url.trim()); setUrl(""); }} className="btn btn-outline btn-sm">{t("Add URL", "添加链接")}</button>
      </div>
      <p className="text-[10px] text-stone-400">{t("First photo is the main profile picture; drag order with the ← button.", "第一张为主图；可用 ← 按钮调整顺序。")}</p>
    </div>
  );
}
