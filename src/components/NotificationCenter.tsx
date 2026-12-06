"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "@/components/L";
import { Bell, BellRing, X } from "lucide-react";
import { useLang } from "./LangProvider";
import { toast as showToast } from "./dialog";
import { api, post, fmtDate } from "@/lib/utils";

type N = { id: number; title: string; body: string; link: string; readAt: string | null; createdAt: string };

function b64ToU8(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export async function enablePush(): Promise<string> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) return "unsupported";
  const perm = await Notification.requestPermission();
  if (perm !== "granted") return perm;
  const reg = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;
  const { publicKey } = await (await api("/api/push")).json();
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(publicKey) });
  await post("/api/push", { subscription: sub.toJSON() });
  return "granted";
}

export default function NotificationCenter({ light }: { light?: boolean }) {
  const { t } = useLang();
  const [items, setItems] = useState<N[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<N | null>(null);
  const [perm, setPerm] = useState<string>("default");
  const lastId = useRef<number>(0);

  const load = useCallback(async () => {
    try {
      const r = await (await api("/api/notifications")).json();
      if (!r.ok) return;
      setItems(r.items);
      setUnread(r.unread + (r.msgUnread || 0));
      const top: N | undefined = r.items[0];
      if (top && lastId.current && top.id > lastId.current && !top.readAt) {
        setToast(top);
        try { new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=").play().catch(() => {}); } catch {}
        if (document.hidden && "Notification" in window && Notification.permission === "granted") {
          navigator.serviceWorker?.getRegistration().then((reg) => reg?.showNotification(top.title, { body: top.body, icon: "/icon.svg", data: { link: top.link } }));
        }
        setTimeout(() => setToast(null), 6000);
      }
      if (top) lastId.current = Math.max(lastId.current, top.id);
    } catch {}
  }, []);

  useEffect(() => {
    load();
    const i = setInterval(load, 12000);
    if ("Notification" in window) {
      setPerm(Notification.permission);
      if (Notification.permission === "granted") enablePush().catch(() => {});
    }
    return () => clearInterval(i);
  }, [load]);

  const markAll = async () => { await post("/api/notifications", {}); load(); };
  const turnOn = async () => {
    const r = await enablePush().catch(() => "error");
    setPerm(r);
    if (r === "granted") post("/api/push", { action: "test" });
    else showToast(t("Notifications are not available here. Open the site in its own browser tab and allow notifications (iPhone: Add to Home Screen first).", "此处无法开启通知。请在独立浏览器标签页打开网站并允许通知（iPhone 需先“添加到主屏幕”）。"));
  };

  return (
    <>
      <div className="relative">
        <button onClick={() => setOpen(!open)} aria-label="Notifications" className={`relative p-2.5 rounded-full ${light ? "hover:bg-white/10" : "hover:bg-cream"}`}>
          {unread > 0 ? <BellRing size={19} /> : <Bell size={19} />}
          {unread > 0 && <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose text-white text-[11px] grid place-items-center">{unread > 99 ? "99+" : unread}</span>}
        </button>
        {open && (
          <div className="absolute right-0 mt-3 w-[340px] max-w-[90vw] card text-ink p-0 overflow-hidden slide-in z-50">
            <div className="flex items-center justify-between px-4 py-3 bg-ink text-white">
              <span className="font-display text-lg">{t("Notifications", "通知")}</span>
              <button onClick={markAll} className="text-[11px] tracking-widest uppercase text-gold-light">{t("Mark all read", "全部已读")}</button>
            </div>
            {perm !== "granted" && (
              <button onClick={turnOn} className="w-full text-left px-4 py-3 bg-cream text-xs flex items-center gap-2 border-b border-gold/10">
                <BellRing size={14} className="text-gold" /> {t("Enable lock-screen alerts for jobs & messages", "开启息屏通知（派单与消息）")}
              </button>
            )}
            <div className="max-h-96 overflow-auto">
              {items.length === 0 && <div className="p-6 text-center text-sm text-stone-400">{t("You're all caught up", "暂无通知")}</div>}
              {items.map((n) => (
                <Link key={n.id} href={n.link || "#"} onClick={() => { post("/api/notifications", { id: n.id }); setOpen(false); }} className={`block px-4 py-3 border-b border-stone-100 hover:bg-ivory ${!n.readAt ? "bg-gold/5" : ""}`}>
                  <div className="flex items-start gap-2">
                    {!n.readAt && <span className="mt-1.5 h-2 w-2 rounded-full bg-gold shrink-0" />}
                    <div className="min-w-0">
                      <div className="text-sm font-medium">{n.title}</div>
                      {n.body && <div className="text-xs text-stone-500 mt-0.5 line-clamp-2">{n.body}</div>}
                      <div className="text-[11px] text-stone-400 mt-1">{fmtDate(n.createdAt)}</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
      {toast && (
        <div className="fixed top-24 right-4 z-[60] w-[340px] max-w-[92vw] card p-4 text-ink slide-in border-l-4 border-l-gold">
          <div className="flex items-start gap-3">
            <span className="h-9 w-9 rounded-full bg-gold/15 grid place-items-center pulse-ring"><BellRing size={16} className="text-gold" /></span>
            <Link href={toast.link || "#"} className="flex-1 min-w-0" onClick={() => setToast(null)}>
              <div className="font-medium text-sm">{toast.title}</div>
              <div className="text-xs text-stone-500 mt-0.5">{toast.body}</div>
            </Link>
            <button onClick={() => setToast(null)}><X size={14} /></button>
          </div>
        </div>
      )}
    </>
  );
}
