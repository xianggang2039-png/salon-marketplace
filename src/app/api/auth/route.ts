import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { users, partners, coupons } from "@/db/schema";
import { checkPw, clearSession, createSession, dropSid, getUser, hashPw } from "@/lib/auth";
import { ensureSeed } from "@/lib/seed";
import { adminIds, notify } from "@/lib/notify";
import { ROLE_HOME } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const u = await getUser();
  return Response.json({ ok: true, user: u ? { id: u.id, name: u.name, role: u.role } : null });
}

const WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILS = 5;
const attempts = new Map<string, { n: number; until: number }>();

function ipOf(req: Request) {
  return (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
}
function lockedFor(key: string) {
  const a = attempts.get(key);
  if (!a || a.n < MAX_FAILS) return 0;
  const left = a.until - Date.now();
  return left > 0 ? Math.ceil(left / 60000) : 0;
}
function noteFail(key: string) {
  const a = attempts.get(key);
  const n = (a && a.until > Date.now() ? a.n : 0) + 1;
  attempts.set(key, { n, until: Date.now() + WINDOW_MS });
  if (attempts.size > 5000) attempts.clear();
}

export async function POST(req: Request) {
  await ensureSeed();
  const b = await req.json().catch(() => ({}));
  const email = String(b.email || "").trim().toLowerCase();
  try {
    if (b.action === "logout") {
      await clearSession();
      return Response.json({ ok: true, redirect: "/" });
    }
    if (b.action === "release") {
      // the browser accepted the cookie, so the spare session id is not needed
      await dropSid(String(b.token || ""));
      return Response.json({ ok: true });
    }
    if (b.action === "login") {
      const gate = `${email}|${ipOf(req)}`;
      const wait = lockedFor(gate);
      if (wait) return Response.json({ ok: false, error: `Too many sign-in attempts. Try again in ${wait} minute${wait > 1 ? "s" : ""}.` }, { status: 429 });
      let [u] = await db.select().from(users).where(eq(users.email, email));
      if (!u) {
        // allow signing in with the phone number on file
        const digits = String(b.email || "").replace(/\D/g, "");
        if (digits) {
          const [byPhone] = await db.select().from(users).where(sql`regexp_replace(${users.phone}, '\\D', '', 'g') = ${digits}`).limit(1);
          u = byPhone ?? u;
        }
      }
      if (!u || !checkPw(String(b.password || ""), u.passwordHash)) {
        noteFail(gate);
        return Response.json({ ok: false, error: "Invalid email or password" });
      }
      attempts.delete(gate);
      if (!u.active) return Response.json({ ok: false, error: "Account disabled — please contact support" });
      const token = await createSession(u.id, u.role);
      return Response.json({ ok: true, redirect: ROLE_HOME[u.role] || "/", token, userId: u.id });
    }
    if (b.action === "register" || b.action === "apply") {
      if (!b.name || !email || String(b.password || "").length < 6) return Response.json({ ok: false, error: "Name, email and a 6+ character password are required" });
      const [exists] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
      if (exists) return Response.json({ ok: false, error: "Email already registered" });
      const isPartner = b.action === "apply";
      const [u] = await db.insert(users).values({
        name: String(b.name), email, phone: String(b.phone || ""), passwordHash: hashPw(String(b.password)),
        role: isPartner ? "partner" : "customer", area: String(b.area || ""), address: String(b.address || ""),
        skills: String(b.skills || ""), title: isPartner ? (b.type === "freelancer" ? "Independent Artist" : "Salon Owner") : "",
      }).returning();
      if (isPartner) {
        const [p] = await db.insert(partners).values({
          name: String(b.businessName || b.name), type: b.type === "freelancer" ? "freelancer" : "salon", ownerId: u.id,
          address: String(b.address || ""), area: String(b.area || ""), phone: String(b.phone || ""), description: String(b.description || ""),
          offersHome: b.offersHome !== false, offersStore: b.type === "freelancer" ? false : b.offersStore !== false,
          tradeLicense: String(b.tradeLicense || ""), status: "pending",
        }).returning();
        await db.update(users).set({ partnerId: p.id }).where(eq(users.id, u.id));
        await notify(await adminIds(), "New partner application", `${p.name} (${p.type}) · ${p.area}`, "/admin?tab=partners");
      } else {
        const code = `WELCOME-${u.id}${Math.floor(Math.random() * 900 + 100)}`;
        await db.insert(coupons).values({ code, userId: u.id, title: "Welcome gift — AED 20 off", type: "fixed", value: 20, minSpend: 100, expiresAt: "2027-12-31" });
        await notify([u.id], "Welcome to Lumière ✨", `Your AED 20 welcome coupon ${code} is in your wallet.`, "/account?tab=wallet");
      }
      const token = await createSession(u.id, u.role);
      return Response.json({ ok: true, redirect: isPartner ? "/partner" : "/account", token, userId: u.id });
    }
    return Response.json({ ok: false, error: "Unknown action" });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message });
  }
}
