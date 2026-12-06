# Lumière — Ladies Salon & Home Beauty Platform (Dubai)

A multi-tenant booking, dispatch and operations platform for a ladies salon brand: public website, customer member centre,
staff workspace, partner (franchise) back office and a platform admin console. Currency AED, 5% VAT, English / 简体中文 / العربية.

## Quick start

```bash
npm install
cp .env.example .env            # set DATABASE_URL (and AUTH_SECRET)
npx drizzle-kit push            # create tables
npm run build && npm run start  # first request seeds demo data automatically
```

Demo accounts (single sign-in at `/login`, each role lands on its own console):

| Role | Email | Password | Lands on |
|---|---|---|---|
| Customer | customer@lumiere.ae | customer123 | `/account` |
| Super admin | admin@lumiere.ae | admin123 | `/admin` |
| Partner | partner@lumiere.ae | partner123 | `/partner` |
| Staff | staff@lumiere.ae | staff123 | `/staff` |

## Architecture

- **Framework** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4.
- **Database** PostgreSQL through Drizzle ORM (`src/db/schema.ts`), no ORM migrations required (`drizzle-kit push`).
- **Auth** `src/lib/auth.ts` — signed JWT cookie **plus** a server-side session id carried in the URL (`/~<sid>/…`) so sign-in
  also works where browsers refuse cookies (embedded previews). `src/proxy.ts` rewrites locale + session prefixes.
- **i18n** `src/lib/i18n.ts` + `src/proxy.ts` — English (no prefix), `/zh`, `/ar`. Chinese is hand-written; Arabic is machine
  translated live (`src/components/LiveTranslator.tsx`) with a curated glossary and a Postgres cache (`translations` table).
- **Notifications** in-app + Web Push (`src/lib/notify.ts`, `public/sw.js`). Voice notes and calls raise a lock-screen alert.
- **Dispatch radio** `src/components/Radio.tsx` — group voice notes (MediaRecorder) and private WebRTC calls with signalling
  stored in `voice_calls`. Membership is granted only by the platform admin (`radio_groups`, `radio_members`).
- **Inventory** `src/components/StockScanner.tsx` — manual entry, QR / Code-128 scanning (BarcodeDetector, jsQR, ZXing),
  on-device OCR (Tesseract.js, assets served from `public/ocr`), auto SKU generation, QR labels, requisitions with approval.
- **PWA** `public/manifest.json`, `public/sw.js` — installable on Android, iOS (Add to Home Screen) and desktop.

### Routes

| Path | Purpose |
|---|---|
| `/` | Homepage: hero carousel, categories, artists, treatments, membership, reviews, FAQ |
| `/services` `/salons` `/membership` | Price list, salons & artists, tiers and offers |
| `/book` | 4-step booking wizard with live quote, coupons, member cards, payment choice |
| `/login` `/join` | One sign-in for every role; partner application |
| `/account` | Member centre: bookings, wallet, messages, profile |
| `/staff` | Jobs, attendance, stock & requisitions, radio, earnings |
| `/partner` | Orders & dispatch, team, earnings, inventory, redeem, radio |
| `/admin` | Bookings, clients, staff, partners, services, carousel, inventory, cards, coupons, redeem, reports, radio, push, settings |
| `/dispatch` | Role-aware shortcut to the radio console |
| `/code` | Admin-only full source listing and zip download |

### API

`/api/auth` `/api/bookings` `/api/account` `/api/staff` `/api/manage` `/api/messages` `/api/notifications` `/api/push`
`/api/inventory` `/api/radio` `/api/translate` `/api/source` `/api/health`

## Design system

**Palette** (tokens in `src/app/globals.css`)

| Token | Hex | Use |
|---|---|---|
| `ivory` | `#faf7f2` | page background |
| `cream` | `#f3ece2` | alternating sections, chips |
| `gold` | `#92703f` | primary accent, buttons (white text ≥ 4.5:1) |
| `gold-dark` | `#8c6c3c` | eyebrow text, prices on light |
| `gold-light` | `#d9c29a` | accents on dark |
| `ink` | `#1a1512` | dark sections, primary text |
| `cocoa` | `#3b2f28` | dark gradient partner |
| `rose` | `#b0574a` | alerts, badges |
| `sand` | `#e8dccb` | borders, subtle fills |

**Typography** — display: *Cormorant Garamond* (headings, prices, numerals via `.num`); body: *Jost* (UI, forms, tables).
Arabic switches to *Noto Naskh Arabic*. Scale: 11px uppercase tracking labels (`.eyebrow`), 14px body, 20–28px card titles,
`clamp(2.2rem, 4vw, 3.4rem)` section titles.

**Shape & motion** — 20px card radius, 999px buttons and chips, 1px `hairline` borders, soft long shadows, 12–14px grid gaps
on phones and 24px on desktop. Motion: 9s Ken Burns hero, 300–500ms ease transitions, arrow-controlled horizontal rails
with CSS scroll-snap, reduced-motion fallbacks.

**Accessibility rules applied** — all body text ≥ 4.5:1 contrast, ≥ 40px touch targets on coarse pointers, visible focus rings,
labelled icon buttons, `aria-live` toasts instead of browser dialogs, `prefers-reduced-motion` support.

## Known limitations

- Card / Apple Pay checkout is a demo — no real charge. Integrate a gateway (Stripe, Network International) for production.
- Browsers cannot auto-play audio while the screen is off: voice notes and calls raise a push alert; tapping it opens the radio.
- WebRTC calls use public STUN; add a TURN server for strict corporate networks.
- Native Android APK / iOS IPA are not produced. The installable app is the PWA above.

## Exporting the source

```bash
python3 scripts/export-source.py     # → .exports/lumiere-full-source.zip
```
