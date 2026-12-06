"use client";
import { useEffect, useRef, useState } from "react";
import { Globe, Check } from "lucide-react";
import { LANGS, useLang } from "./LangProvider";

/** Globe button → English / 简体中文 / العربية. The choice is kept in the URL, so it survives every page. */
export default function LangMenu({ light, block, compact }: { light?: boolean; block?: boolean; compact?: boolean }) {
  const { ui, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const [going, setGoing] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const cur = LANGS.find((l) => l.code === ui) || LANGS[0];
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", h);
    document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, []);
  const pick = (code: string) => {
    if (code === ui) return setOpen(false);
    setGoing(code);
    setLang(code);
  };
  return (
    <div ref={ref} className={`relative notranslate ${block ? "w-full" : ""}`} translate="no">
      <button onClick={() => setOpen(!open)} aria-label="Language" className={`group flex items-center gap-2 rounded-full ${compact ? "p-2.5 sm:pl-2 sm:pr-3 sm:py-1.5" : "pl-2 pr-3 py-1.5"} border transition ${block ? "w-full justify-center py-2.5" : ""} ${light ? "border-white/30 hover:bg-white/10" : "border-gold/30 hover:bg-cream"}`}>
        <Globe size={17} strokeWidth={1.5} className={`transition-transform duration-700 group-hover:rotate-[200deg] ${light ? "" : "text-gold"}`} />
        <span className={`text-[11px] tracking-[.15em] uppercase ${compact ? "hidden sm:inline" : ""}`}>{cur.code === "en" ? "EN" : cur.native}</span>
      </button>
      {open && (
        <div className={`absolute ${block ? "left-0 right-0 bottom-full mb-2" : "right-0 mt-3 w-[260px] max-w-[calc(100vw-2rem)]"} card p-2 text-ink slide-in z-[90]`}>
          <div className="flex items-center gap-3 px-3 pt-2 pb-3 border-b hairline">
            <span className="h-9 w-9 rounded-full bg-ink text-gold-light grid place-items-center"><Globe size={17} strokeWidth={1.5} /></span>
            <div><div className="font-display text-xl leading-none">{t("Language", "语言")}</div><div className="text-[11px] text-stone-400 mt-1">{t("Remembered on every page", "在所有页面保持")}</div></div>
          </div>
          <div className="p-1 space-y-1">
            {LANGS.map((l) => (
              <button key={l.code} onClick={() => pick(l.code)} className={`w-full flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition ${ui === l.code ? "bg-ink text-white" : "hover:bg-cream"}`}>
                <span className={`h-8 w-8 rounded-full grid place-items-center text-xs font-medium shrink-0 ${ui === l.code ? "bg-gold text-white" : "bg-cream text-gold-dark"}`}>{l.short}</span>
                <span className="flex-1 min-w-0"><span className="block text-sm">{l.native}</span><span className={`block text-[11px] ${ui === l.code ? "text-white/60" : "text-stone-400"}`}>{l.label}</span></span>
                {going === l.code ? <span className="h-3.5 w-3.5 rounded-full border-2 border-gold border-t-transparent animate-spin" /> : ui === l.code && <Check size={15} className="text-gold-light shrink-0" />}
              </button>
            ))}
          </div>
          <div className="px-3 py-2 text-[11px] text-stone-400 border-t hairline">{t("Prices are always shown in AED.", "价格始终以 AED 显示。")}</div>
        </div>
      )}
    </div>
  );
}
