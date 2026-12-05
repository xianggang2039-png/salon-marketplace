"use client";
import { createContext, useCallback, useContext, useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { post, setClientSid, type Lang } from "@/lib/utils";
import { LANGS, CODES, splitPath, withLocale, withSid } from "@/lib/i18n";

export { LANGS };

type Ctx = {
  lang: Lang; ui: string; sid: string;
  t: (en: string, zh: string) => string;
  /** switch language (kept in the URL, so it survives every page) */
  setLang: (code: string) => void;
  /** internal link → same language + same session */
  lhref: (p: string) => string;
  /** finish signing in: go to `path`, by cookie if the browser kept it, otherwise with the session in the address */
  enter: (token: string, userId: number, path: string) => Promise<void>;
  signOut: () => Promise<void>;
};
const LangCtx = createContext<Ctx>({ lang: "en", ui: "en", sid: "", t: (en) => en, setLang: () => {}, lhref: (p) => p, enter: async () => {}, signOut: async () => {} });

const HOLD = "lm:"; // window.name marker — survives navigations inside this tab / frame and needs no storage permission
const here = () => location.pathname + location.search + location.hash;

export function LangProvider({ ui, sid, authed, children }: { ui: string; sid: string; authed: boolean; children: ReactNode }) {
  const lang: Lang = ui === "zh" ? "zh" : "en";
  setClientSid(sid);
  const lhref = useCallback((p: string) => withSid(sid, withLocale(ui, p)), [ui, sid]);

  const setLang = useCallback((code: string) => {
    try { localStorage.setItem("lang", code); } catch {}
    location.assign(withSid(sid, withLocale(code, here())));
  }, [sid]);

  const enter = useCallback(async (token: string, userId: number, path: string) => {
    let cookieOk = false;
    try {
      const me = await fetch("/api/auth", { cache: "no-store" }).then((x) => x.json());
      cookieOk = !!me?.user && me.user.id === userId;
    } catch {}
    // Keep the spare session (and where we were heading) until the next page proves the cookie really works for
    // page loads too — some browsers accept it for background requests but drop it on navigation.
    try { window.name = `${HOLD}${token}|${path}`; } catch {}
    if (cookieOk) location.assign(withLocale(ui, path));
    // cookies refused (embedded preview / strict privacy): carry the session in the address instead
    else location.assign(withSid(token, withLocale(ui, path)));
  }, [ui]);

  const signOut = useCallback(async () => {
    await post("/api/auth", { action: "logout" });
    try { window.name = ""; } catch {}
    location.assign(withLocale(ui, "/"));
  }, [ui]);

  useEffect(() => {
    try {
      const { sid: urlSid, ui: urlUi } = splitPath(location.pathname);
      const [held, heldPath] = window.name.startsWith(HOLD) ? window.name.slice(HOLD.length).split("|") : ["", ""];
      if (urlSid && urlSid !== sid) {
        // expired or unnecessary session in the address → clean URL
        if (held === urlSid) window.name = "";
        location.replace(withLocale(urlUi, here()));
        return;
      }
      if (sid) window.name = HOLD + sid;
      else if (held && authed) {
        // the cookie works for page loads → the spare session is not needed
        window.name = "";
        fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "release", token: held }), keepalive: true }).catch(() => {});
      } else if (held) {
        // signed in, but this page load arrived without a session (cookie dropped, or a link without the prefix) → restore it
        window.name = HOLD + held;
        location.replace(withSid(held, withLocale(urlUi, heldPath || here())));
        return;
      }
      let saved: string | null = null;
      try { saved = localStorage.getItem("lang"); } catch {}
      if (urlUi === "en" && saved && saved !== "en" && CODES.includes(saved)) location.replace(withSid(sid, withLocale(saved, here())));
      else if (urlUi !== "en") { try { localStorage.setItem("lang", urlUi); } catch {} }
    } catch {}
  }, [sid, authed]);

  return <LangCtx.Provider value={{ lang, ui, sid, t: (en, zh) => (lang === "zh" ? zh : en), setLang, lhref, enter, signOut }}>{children}</LangCtx.Provider>;
}

export const useLang = () => useContext(LangCtx);

/** Current pathname without session / locale prefixes ("/~abc/zh/admin" → "/admin"). */
export function useBarePath() {
  return splitPath(usePathname() || "/").rest;
}
