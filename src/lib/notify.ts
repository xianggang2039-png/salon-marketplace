import * as webpush from "web-push";
import { eq, inArray, and } from "drizzle-orm";
import { db } from "@/db";
import { notifications, pushSubs, settings, users } from "@/db/schema";

let vapidCache: { publicKey: string; privateKey: string } | null = null;

export async function getSetting(key: string, def: string) {
  const [s] = await db.select().from(settings).where(eq(settings.key, key));
  return s ? s.value : def;
}
export async function getNum(key: string, def: number) {
  const v = Number(await getSetting(key, String(def)));
  return Number.isFinite(v) ? v : def;
}
export async function setSetting(key: string, value: string) {
  await db.insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value } });
}

export async function getVapid() {
  if (vapidCache) return vapidCache;
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    vapidCache = { publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY };
    return vapidCache;
  }
  const pub = await getSetting("vapid_public", "");
  const priv = await getSetting("vapid_private", "");
  if (pub && priv) {
    vapidCache = { publicKey: pub, privateKey: priv };
    return vapidCache;
  }
  const keys = webpush.generateVAPIDKeys();
  await setSetting("vapid_public", keys.publicKey);
  await setSetting("vapid_private", keys.privateKey);
  vapidCache = keys;
  return keys;
}

export async function notify(userIds: number[], title: string, body = "", link = "") {
  const ids = Array.from(new Set(userIds.filter(Boolean)));
  if (!ids.length) return;
  await db.insert(notifications).values(ids.map((userId) => ({ userId, title, body, link })));
  try {
    const subs = await db.select().from(pushSubs).where(inArray(pushSubs.userId, ids));
    if (!subs.length) return;
    const v = await getVapid();
    webpush.setVapidDetails("mailto:hello@lumiere.ae", v.publicKey, v.privateKey);
    const payload = JSON.stringify({ title, body, link: link || "/", kind: title.includes("📞") ? "call" : title.includes("📻") ? "radio" : "message" });
    await Promise.all(
      subs.map(async (s) => {
        try {
          await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 3600 });
        } catch (e: unknown) {
          const code = (e as { statusCode?: number })?.statusCode;
          if (code === 404 || code === 410 || code === 401 || code === 403) await db.delete(pushSubs).where(eq(pushSubs.id, s.id));
        }
      })
    );
  } catch {
    /* push is best effort */
  }
}

export async function adminIds() {
  const rows = await db.select({ id: users.id }).from(users).where(and(eq(users.role, "admin"), eq(users.active, true)));
  return rows.map((r) => r.id);
}

export async function notifyRole(role: string, title: string, body = "", link = "") {
  const rows = await db.select({ id: users.id }).from(users).where(and(eq(users.role, role), eq(users.active, true)));
  await notify(rows.map((r) => r.id), title, body, link);
  return rows.length;
}
