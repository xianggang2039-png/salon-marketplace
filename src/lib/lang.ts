import { headers } from "next/headers";
import type { Lang } from "./utils";
import { CODES, withLocale, withSid } from "./i18n";

/** Full UI locale code from the URL prefix (set by src/proxy.ts). */
export async function getUi(): Promise<string> {
  const h = (await headers()).get("x-lang") || "en";
  return CODES.includes(h) ? h : "en";
}

/** Session id carried in the URL (cookie-less mode), if any. */
export async function getSid(): Promise<string> {
  return (await headers()).get("x-sid") || "";
}

/** Content language: hand-written English or Chinese (Arabic renders English, then live-translates). */
export async function getLang(): Promise<Lang> {
  return (await getUi()) === "zh" ? "zh" : "en";
}

export async function getT() {
  const ui = await getUi();
  const lang: Lang = ui === "zh" ? "zh" : "en";
  return { lang, ui, t: (en: string, zh: string) => (lang === "zh" ? zh : en) };
}

/** Locale- and session-aware path for server redirects. */
export async function lp(path: string) {
  return withSid(await getSid(), withLocale(await getUi(), path));
}
