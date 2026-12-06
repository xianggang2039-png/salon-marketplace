import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { getSid, getUi } from "@/lib/lang";
import { isMachine } from "@/lib/i18n";
import { getAuth } from "@/lib/auth";
import { ensureSeed } from "@/lib/seed";
import { LangProvider } from "@/components/LangProvider";
import LiveTranslator from "@/components/LiveTranslator";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import DialogHost from "@/components/dialog";
import PwaRegistrar from "@/components/PwaRegistrar";

export const metadata: Metadata = {
  title: "Lumière · Luxury Ladies Salon & Home Beauty Dubai",
  description: "Book hair, keratin, hair botox, nails, lashes, facials, Moroccan bath, makeup & henna — in salon or at home across Dubai. Prices in AED.",
  manifest: "/manifest.json",
};
export const viewport: Viewport = { themeColor: "#1a1512" };
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: ReactNode }) {
  await ensureSeed();
  const ui = await getUi();
  const machine = isMachine(ui);
  const { user: u, via } = await getAuth();
  const sid = via === "sid" ? await getSid() : "";
  const user = u ? { id: u.id, name: u.name, role: u.role, avatar: u.avatar } : null;
  return (
    <html lang={ui === "zh" ? "zh-CN" : ui} className={machine ? "tr-pending" : undefined} suppressHydrationWarning>
      <head>
        <meta name="referrer" content="same-origin" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="Lumière" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="512x512" href="/icon-512.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />
        <link rel="icon" type="image/svg+xml" href="/icon.svg" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500;600&display=swap"
        />
        {ui === "ar" && <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400;500;600&display=swap" />}
      </head>
      <body className="antialiased">
        <LangProvider ui={ui} sid={sid} authed={!!u}>
          <Header user={user} />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <BottomNav user={user} />
          <DialogHost />
          {machine && <LiveTranslator lang={ui} />}
          <PwaRegistrar />
        </LangProvider>
      </body>
    </html>
  );
}
