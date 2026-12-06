import { SignJWT, jwtVerify } from "jose";
import { cookies, headers } from "next/headers";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { eq, lt } from "drizzle-orm";
import { db } from "@/db";
import { users, sessions } from "@/db/schema";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET || "lumiere-dubai-platform-secret-2026-change-me");
const SID_DAYS = 7;

export type User = typeof users.$inferSelect;

/** Cookie attributes that also work when the site is embedded in an iframe over HTTPS. */
export async function cookieOpts() {
  const h = await headers();
  const from = h.get("origin") || h.get("referer") || "";
  const proto = (h.get("x-forwarded-proto") || "").split(",")[0].trim();
  const host = (h.get("x-forwarded-host") || h.get("host") || "").toLowerCase();
  const local = /^(localhost|127\.|0\.0\.0\.0|\[::1\]|10\.|192\.168\.|169\.254\.)/.test(host);
  const https = from ? from.startsWith("https") : proto ? proto === "https" : !local;
  return https ? ({ sameSite: "none", secure: true, partitioned: true } as const) : ({ sameSite: "lax" } as const);
}

/**
 * Signs the visitor in two ways at once:
 *  1. a secure cookie — used in a normal browser tab;
 *  2. a server-side session id (returned) — the client carries it in the address / a header when the
 *     browser refuses cookies (embedded previews, strict privacy modes). Unused ids are released by the client.
 */
export async function createSession(userId: number, role: string): Promise<string> {
  const token = await new SignJWT({ uid: userId, role }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("30d").sign(secret);
  (await cookies()).set("sess", token, { httpOnly: true, path: "/", maxAge: 60 * 60 * 24 * 30, ...(await cookieOpts()) });
  const sid = randomBytes(18).toString("base64url");
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date())); // housekeeping: drop expired sessions
  await db.insert(sessions).values({ id: sid, userId, expiresAt: new Date(Date.now() + SID_DAYS * 86400000) });
  return sid;
}

export async function dropSid(sid: string) {
  if (sid) await db.delete(sessions).where(eq(sessions.id, sid));
}

export async function clearSession() {
  (await cookies()).set("sess", "", { httpOnly: true, path: "/", maxAge: 0, ...(await cookieOpts()) });
  const h = await headers();
  await dropSid(h.get("x-session") || h.get("x-sid") || "");
}

/** Who is signed in, and how (URL/header session id, or cookie). */
export async function getAuth(): Promise<{ user: User | null; via: "sid" | "cookie" | null }> {
  const h = await headers();
  const sid = h.get("x-sid") || h.get("x-session") || "";
  if (sid) {
    const [s] = await db.select().from(sessions).where(eq(sessions.id, sid));
    if (s && s.expiresAt.getTime() > Date.now()) {
      const [u] = await db.select().from(users).where(eq(users.id, s.userId));
      if (u && u.active) return { user: u, via: "sid" };
    }
  }
  const token = (await cookies()).get("sess")?.value;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, secret);
      const [u] = await db.select().from(users).where(eq(users.id, Number(payload.uid)));
      if (u && u.active) return { user: u, via: "cookie" };
    } catch {
      /* invalid / expired cookie */
    }
  }
  return { user: null, via: null };
}

export async function getUser(): Promise<User | null> {
  return (await getAuth()).user;
}

/** Resolve a user from an explicit /~sid session token (used when the client cannot send cookies or headers). */
export async function getAuthBySid(token: string): Promise<User | null> {
  const sid = String(token || "").trim();
  if (!sid) return null;
  const [s] = await db.select().from(sessions).where(eq(sessions.id, sid));
  if (!s || s.expiresAt.getTime() <= Date.now()) return null;
  const [u] = await db.select().from(users).where(eq(users.id, s.userId));
  return u && u.active ? u : null;
}

export const hashPw = (p: string) => bcrypt.hashSync(p, 10);
export const checkPw = (p: string, h: string) => bcrypt.compareSync(p, h);

export function publicUser(u: User) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...rest } = u;
  return rest;
}
export type PublicUser = ReturnType<typeof publicUser>;
