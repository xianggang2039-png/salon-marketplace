"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useLang } from "./LangProvider";

/**
 * In-app replacements for alert() / confirm().
 * Browsers silently suppress native dialogs inside embedded frames, which made buttons look dead.
 */
type Kind = "ok" | "err" | "info";
type Toast = { id: number; msg: string; kind: Kind };
type Ask = { msg: string; danger?: boolean; resolve: (v: boolean) => void };

let pushToast: ((msg: string, kind: Kind) => void) | null = null;
let openAsk: ((msg: string, danger?: boolean) => Promise<boolean>) | null = null;

export function toast(msg: unknown, kind: Kind = "info") {
  const text = String(msg || (kind === "err" ? "Something went wrong" : "Done"));
  if (pushToast) pushToast(text, kind);
}
export function ask(msg: string, danger = false): Promise<boolean> {
  return openAsk ? openAsk(msg, danger) : Promise.resolve(true);
}

export default function DialogHost() {
  const { t } = useLang();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [q, setQ] = useState<Ask | null>(null);
  useEffect(() => {
    let n = 0;
    pushToast = (msg, kind) => {
      const id = ++n;
      setToasts((x) => [...x.slice(-3), { id, msg, kind }]);
      setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), kind === "err" ? 6500 : kind === "info" ? 9000 : 3800);
    };
    openAsk = (msg, danger) => new Promise<boolean>((resolve) => setQ({ msg, danger, resolve }));
    return () => { pushToast = null; openAsk = null; };
  }, []);
  const answer = (v: boolean) => { q?.resolve(v); setQ(null); };
  return (
    <>
      <div className="fixed z-[120] top-20 inset-x-0 flex flex-col items-center gap-2 px-4 pointer-events-none" aria-live="polite">
        {toasts.map((x) => (
          <div key={x.id} data-toast={x.kind} className={`pointer-events-auto max-w-md w-full sm:w-auto rounded-2xl px-4 py-3 shadow-2xl text-sm flex items-start gap-2.5 slide-in ${x.kind === "err" ? "bg-rose text-white" : x.kind === "ok" ? "bg-emerald-600 text-white" : "bg-ink text-white"}`}>
            {x.kind === "err" ? <AlertCircle size={17} className="shrink-0 mt-0.5" /> : x.kind === "ok" ? <CheckCircle2 size={17} className="shrink-0 mt-0.5" /> : <Info size={17} className="shrink-0 mt-0.5 text-gold-light" />}
            <span className="flex-1 whitespace-pre-wrap break-words">{x.msg}</span>
            <button onClick={() => setToasts((y) => y.filter((z) => z.id !== x.id))} aria-label="Dismiss" className="opacity-70 hover:opacity-100"><X size={15} /></button>
          </div>
        ))}
      </div>
      {q && (
        <div className="fixed inset-0 z-[130] bg-ink/55 backdrop-blur-sm grid place-items-center p-4" onClick={() => answer(false)}>
          <div className="card w-full max-w-sm p-6 slide-in" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start gap-3">
              <span className={`h-10 w-10 rounded-full grid place-items-center shrink-0 ${q.danger ? "bg-rose/15 text-rose" : "bg-gold/15 text-gold-dark"}`}><AlertCircle size={19} /></span>
              <p className="text-[15px] leading-relaxed pt-1.5">{q.msg}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button data-ask="no" onClick={() => answer(false)} className="btn btn-outline">{t("Not now", "取消")}</button>
              <button data-ask="yes" onClick={() => answer(true)} className={`btn ${q.danger ? "btn-dark" : "btn-gold"}`}>{t("Yes, continue", "确定")}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
