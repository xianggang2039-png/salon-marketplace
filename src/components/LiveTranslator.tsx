"use client";
import { useEffect } from "react";
import { AR_GLOSSARY } from "@/lib/glossaryAr";

const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "TEXTAREA", "SVG", "KBD"]);
const ATTRS = ["placeholder", "title", "aria-label"];
/** translate only real words — skip prices ("AED 120"), codes ("LMC-100001"), numbers, emoji */
const wants = (s: string) => /\p{L}{2,}/u.test(s) && !/^[\sA-Z0-9.,:;%+\-–—×·/()#★✦•|&'’"!?@]*$/.test(s);

async function googleDirect(lang: string, texts: string[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  try {
    const body = new URLSearchParams();
    texts.forEach((t) => body.append("q", t));
    const r = await fetch(`https://translate.googleapis.com/translate_a/t?client=gtx&sl=en&tl=${lang}`, { method: "POST", body });
    const arr = await r.json();
    (Array.isArray(arr) ? arr : [arr]).forEach((x: unknown, i: number) => {
      const v = Array.isArray(x) ? x[0] : x;
      if (typeof v === "string" && v.trim()) out[texts[i]] = v;
    });
  } catch {}
  return out;
}

async function translate(lang: string, texts: string[]): Promise<Record<string, string>> {
  let map: Record<string, string> = {};
  try {
    const r = await fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang, texts }) });
    const j = await r.json();
    if (j?.ok) map = j.map || {};
  } catch {}
  const missing = texts.filter((t) => !map[t]);
  if (missing.length) {
    // server rate-limited/offline → translate from the visitor's browser and share the result
    const direct: Record<string, string> = {};
    for (let i = 0; i < missing.length; i += 80) Object.assign(direct, await googleDirect(lang, missing.slice(i, i + 80)));
    if (Object.keys(direct).length) {
      Object.assign(map, direct);
      fetch("/api/translate", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang, map: direct }) }).catch(() => {});
    }
  }
  return map;
}

/**
 * Translates visible text in place (only nodeValue / attributes are changed — never the DOM structure),
 * so React keeps working and every re-render or navigation is re-translated automatically.
 */
export default function LiveTranslator({ lang }: { lang: string }) {
  useEffect(() => {
    const store = `tr:${lang}`;
    let cache: Record<string, string> = {};
    try { cache = JSON.parse(localStorage.getItem(store) || "{}"); } catch {}
    const fixed: Record<string, string> = lang === "ar" ? AR_GLOSSARY : {};
    const look = (s: string): string | undefined => fixed[s] ?? cache[s];
    const mine = new WeakMap<Node, string>();
    const attrDone = new WeakMap<Element, Record<string, string>>();
    const pending = new Set<string>();
    const failed = new Set<string>();
    const baseTitle = document.title;
    let busy = false;
    let timer = 0;
    let revealed = false;
    const reveal = () => { if (!revealed) { revealed = true; document.documentElement.classList.remove("tr-pending"); } };

    const skipEl = (el: Element | null) => {
      for (let e = el; e; e = e.parentElement) {
        if (SKIP.has(e.tagName.toUpperCase()) || e.getAttribute("translate") === "no" || e.classList.contains("notranslate")) return true;
      }
      return false;
    };
    const filter: NodeFilter = {
      acceptNode(n: Node) {
        if (n.nodeType === 1) {
          const e = n as Element;
          return SKIP.has(e.tagName.toUpperCase()) || e.getAttribute("translate") === "no" || e.classList.contains("notranslate") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    };
    const doText = (n: Text) => {
      const v = n.nodeValue || "";
      if (mine.get(n) === v) return;
      const s = v.trim();
      if (!s || !wants(s)) return;
      const tr = look(s);
      if (tr) {
        const out = v.replace(s, tr);
        mine.set(n, out);
        if (n.nodeValue !== out) n.nodeValue = out;
      } else if (!failed.has(s)) pending.add(s);
    };
    const doAttr = (el: Element) => {
      const done = attrDone.get(el) || {};
      for (const a of ATTRS) {
        const v = el.getAttribute(a);
        if (!v || done[a] === v) continue;
        const s = v.trim();
        if (!wants(s)) continue;
        const tr = look(s);
        if (tr) { done[a] = tr; el.setAttribute(a, tr); } else if (!failed.has(s)) pending.add(s);
      }
      attrDone.set(el, done);
    };
    const scan = (root: Node) => {
      if (root.nodeType === 3) { if (!skipEl(root.parentElement)) doText(root as Text); return; }
      if (root.nodeType !== 1) return;
      const el = root as Element;
      if (skipEl(el)) return;
      const w = document.createTreeWalker(el, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, filter);
      for (let n = w.nextNode(); n; n = w.nextNode()) doText(n as Text);
      if (el.matches(ATTRS.map((a) => `[${a}]`).join(","))) doAttr(el);
      el.querySelectorAll(ATTRS.map((a) => `[${a}]`).join(",")).forEach((x) => { if (!skipEl(x)) doAttr(x); });
    };
    const applyTitle = () => { const tt = look(baseTitle); if (tt) document.title = tt; else if (!failed.has(baseTitle)) pending.add(baseTitle); };

    const flush = async () => {
      if (busy) return;
      if (!pending.size) return reveal();
      busy = true;
      const batch = Array.from(pending).slice(0, 200);
      batch.forEach((s) => pending.delete(s));
      const map = await translate(lang, batch);
      Object.assign(cache, map);
      batch.forEach((s) => { if (!look(s)) failed.add(s); });
      try { localStorage.setItem(store, JSON.stringify(cache)); } catch { try { localStorage.removeItem(store); } catch {} }
      busy = false;
      scan(document.body);
      applyTitle();
      reveal();
      if (pending.size) schedule(60);
    };
    const schedule = (ms = 140) => { clearTimeout(timer); timer = window.setTimeout(flush, ms); };

    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === "characterData") {
          const n = m.target as Text;
          if (mine.get(n) !== n.nodeValue && !skipEl(n.parentElement)) doText(n);
        } else if (m.type === "childList") m.addedNodes.forEach(scan);
        else if (m.type === "attributes" && m.target.nodeType === 1 && !skipEl(m.target as Element)) doAttr(m.target as Element);
      }
      if (pending.size) schedule();
    });

    scan(document.body);
    applyTitle();
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    if (pending.size) flush(); else reveal();
    const safety = window.setTimeout(reveal, 2500);
    return () => { mo.disconnect(); clearTimeout(timer); clearTimeout(safety); };
  }, [lang]);
  return null;
}
