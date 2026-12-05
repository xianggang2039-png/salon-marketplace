/** Locale + session routing shared by server, proxy and client. English is the default (no URL prefix). */
export const LANGS = [
  { code: "en", label: "English", native: "English", short: "EN", human: true },
  { code: "zh", label: "Chinese", native: "简体中文", short: "中", human: true },
  { code: "ar", label: "Arabic", native: "العربية", short: "ع", human: false },
] as const;

export const CODES: string[] = LANGS.map((l) => l.code);
export const PREFIXED: string[] = CODES.filter((c) => c !== "en");
/** Arabic is rendered from the English copy by the live translator (cached in Postgres). */
export const isMachine = (c: string) => c !== "en" && c !== "zh" && CODES.includes(c);

const LOCALE_RE = new RegExp(`^/(${PREFIXED.join("|")})(?=/|$|\\?|#)`);
/** Optional first segment "/~<session id>" — only present when the browser refused the login cookie. */
const SID_RE = /^\/~([A-Za-z0-9_-]{16,64})(?=\/|$|\?|#)/;

const norm = (p: string) => (!p ? "/" : p.startsWith("/") ? p : `/${p}`);

/** "/zh/services?cat=x" → { ui: "zh", rest: "/services?cat=x" } */
export function splitLocale(path: string): { ui: string; rest: string } {
  const p = path || "/";
  const m = p.match(LOCALE_RE);
  if (!m) return { ui: "en", rest: p };
  return { ui: m[1], rest: norm(p.slice(m[0].length)) };
}

/** "/~abc…/zh/admin?tab=x" → { sid: "abc…", ui: "zh", rest: "/admin?tab=x" } */
export function splitPath(path: string): { sid: string; ui: string; rest: string } {
  let p = path || "/";
  let sid = "";
  const m = p.match(SID_RE);
  if (m) { sid = m[1]; p = norm(p.slice(m[0].length)); }
  return { sid, ...splitLocale(p) };
}

/** Path without session and locale prefixes. */
export const stripLocale = (p: string) => splitPath(p).rest;

const internal = (path: string) => !!path && path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/api");

/** Prefix an internal path with the locale ("/book" → "/zh/book"). Any session prefix is removed; external links are untouched. */
export function withLocale(ui: string, path: string) {
  if (!internal(path)) return path;
  const rest = stripLocale(path);
  if (ui === "en" || !PREFIXED.includes(ui)) return rest;
  if (rest === "/") return `/${ui}`;
  if (rest.startsWith("/?") || rest.startsWith("/#")) return `/${ui}${rest.slice(1)}`;
  return `/${ui}${rest}`;
}

/** Add the session prefix to an (already localised) internal path. No-op without a session id. */
export function withSid(sid: string, path: string) {
  if (!sid || !internal(path)) return path;
  const bare = norm(path.replace(SID_RE, ""));
  return bare === "/" ? `/~${sid}` : `/~${sid}${bare}`;
}
