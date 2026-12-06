"use client";
import { useEffect, useState } from "react";
import { Check, Smartphone } from "lucide-react";
import { useLang } from "./LangProvider";
import { toast } from "./dialog";

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/**
 * Internal-only install control for the dispatch console (not on the public site).
 * Installs the PWA so staff can open the radio from their phone's home screen.
 */
export default function InstallRadio() {
  const { t } = useLang();
  const [prompt, setPrompt] = useState<PromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    setInstalled(window.matchMedia("(display-mode: standalone)").matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    const before = (e: Event) => { e.preventDefault(); setPrompt(e as PromptEvent); };
    const done = () => { setInstalled(true); setPrompt(null); };
    window.addEventListener("beforeinstallprompt", before);
    window.addEventListener("appinstalled", done);
    return () => { window.removeEventListener("beforeinstallprompt", before); window.removeEventListener("appinstalled", done); };
  }, []);

  const install = async () => {
    if (prompt) {
      await prompt.prompt();
      const choice = await prompt.userChoice.catch(() => ({ outcome: "dismissed" }));
      if (choice.outcome === "accepted") { setInstalled(true); toast(t("Installed — open it from your home screen.", "已安装，可从主屏幕打开。"), "ok"); }
      setPrompt(null);
    } else {
      toast(ios
        ? t("iPhone: in Safari tap Share → Add to Home Screen.", "iPhone：在 Safari 点击分享 → 添加到主屏幕。")
        : t("Android/desktop: open the browser menu → Install app / Add to Home Screen.", "安卓/电脑：浏览器菜单 → 安装应用 / 添加到主屏幕。"));
    }
  };

  if (installed) {
    return (
      <span className="chip bg-emerald-50 text-emerald-700 whitespace-nowrap"><Check size={12} />{t("App installed", "已安装应用")}</span>
    );
  }

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="btn btn-outline btn-sm whitespace-nowrap"><Smartphone size={14} />{t("Install on phone", "安装到手机")}</button>
      {open && (
        <div className="absolute right-0 mt-2 w-72 card p-4 text-ink slide-in z-40">
          <div className="font-display text-xl">{t("Install the staff app", "安装员工端应用")}</div>
          <p className="text-xs text-stone-500 mt-1">{t("Installs the website as an app. Same account, same radio.", "把网站安装为应用，账号与对讲与网页完全一致。")}</p>
          <ol className="text-xs text-stone-600 mt-3 space-y-1.5 list-decimal list-inside">
            {ios ? (
              <>
                <li>{t("Open this page in Safari", "在 Safari 中打开本页面")}</li>
                <li>{t("Tap Share → Add to Home Screen", "点击分享 → 添加到主屏幕")}</li>
              </>
            ) : (
              <>
                <li>{t("Open the browser menu (⋮)", "打开浏览器菜单 (⋮)")}</li>
                <li>{t("Tap “Install app” / “Add to Home Screen”", "点击“安装应用 / 添加到主屏幕”")}</li>
              </>
            )}
          </ol>
          {prompt && <button onClick={install} className="btn btn-gold btn-sm w-full mt-3"><Smartphone size={13} />{t("Install now", "立即安装")}</button>}
          <p className="text-[11px] text-stone-400 mt-3 leading-relaxed">{t("This is a PWA, not an APK/IPA. Lock-screen alerts arrive as push notifications; browsers cannot auto-play audio while the screen is off.", "这是 PWA，不是 APK/IPA。锁屏提醒以推送形式送达；浏览器无法在息屏时自动播放声音。")}</p>
        </div>
      )}
    </div>
  );
}
