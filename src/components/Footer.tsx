"use client";
import Link from "@/components/L";

import { Camera as Instagram, MapPin, Phone, Mail, MessageCircle } from "lucide-react";
import { useBarePath, useLang } from "./LangProvider";
import { CATEGORIES, wa } from "@/lib/utils";

export default function Footer() {
  const { t, lang } = useLang();
  const path = useBarePath();
  if (["/admin", "/staff", "/partner", "/book"].some((p) => path.startsWith(p))) return null;
  return (
    <footer className="bg-ink text-white/80 mt-0">
      <div className="mx-auto max-w-7xl px-6 py-16 grid gap-12 md:grid-cols-4">
        <div>
          <div className="font-display text-3xl tracking-[.18em] text-white">LUMIÈRE</div>
          <div className="text-[11px] tracking-[.5em] text-gold mt-1">DUBAI · LADIES SALON</div>
          <p className="mt-5 text-sm leading-relaxed text-white/60">{t("A curated network of Dubai's finest ladies salons and independent beauty artists — in salon or at your home.", "迪拜精选女士沙龙与独立美容师网络 —— 门店或上门，尽享奢华。")}</p>
          <div className="flex gap-3 mt-6">
            <a href="https://instagram.com" aria-label="Instagram" className="h-11 w-11 rounded-full border border-white/20 grid place-items-center hover:bg-gold hover:border-gold transition"><Instagram size={16} /></a>
            <a href={wa("+971501110001", "Hello Lumière!")} aria-label="WhatsApp" className="h-11 w-11 rounded-full border border-white/20 grid place-items-center hover:bg-gold hover:border-gold transition"><MessageCircle size={16} /></a>
          </div>
        </div>
        <div>
          <div className="eyebrow mb-5">{t("Services", "服务")}</div>
          <ul className="space-y-2 text-sm">
            {CATEGORIES.slice(0, 7).map((c) => <li key={c.slug}><Link href={`/services?cat=${c.slug}`} className="hover:text-gold inline-block py-1">{lang === "zh" ? c.zh : c.en}</Link></li>)}
          </ul>
        </div>
        <div>
          <div className="eyebrow mb-5">{t("Lumière", "关于")}</div>
          <ul className="space-y-2 text-sm">
            <li><Link href="/book?type=home" className="hover:text-gold inline-block py-1">{t("Home service", "上门服务")}</Link></li>
            <li><Link href="/salons" className="hover:text-gold inline-block py-1">{t("Salons & artists", "门店与美容师")}</Link></li>
            <li><Link href="/membership" className="hover:text-gold inline-block py-1">{t("Membership", "会员计划")}</Link></li>
            <li><Link href="/join" className="hover:text-gold inline-block py-1">{t("Become a partner", "成为合作伙伴")}</Link></li>
            <li><Link href="/account" className="hover:text-gold inline-block py-1">{t("Member centre", "会员中心")}</Link></li>
          </ul>
        </div>
        <div>
          <div className="eyebrow mb-5">{t("Visit us", "联系我们")}</div>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2"><MapPin size={16} className="text-gold shrink-0 mt-0.5" />Boulevard Plaza Tower 1, Downtown Dubai</li>
            <li className="flex gap-2"><Phone size={16} className="text-gold shrink-0 mt-0.5" />+971 50 111 0001</li>
            <li className="flex gap-2"><Mail size={16} className="text-gold shrink-0 mt-0.5" />concierge@lumiere.ae</li>
            <li className="text-white/50">{t("Daily 9:00 – 23:00 · Home service 8:00 – 24:00", "每日 9:00 – 23:00 · 上门 8:00 – 24:00")}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs text-white/40">
        © {new Date().getFullYear()} Lumière Beauty Platform LLC · Dubai, UAE · {t("All prices in AED, VAT 5% applies", "所有价格以 AED 计，另收 5% 增值税")}
      </div>
    </footer>
  );
}
