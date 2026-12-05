import { db } from "@/db";
import { pushSubs } from "@/db/schema";
import { getUser } from "@/lib/auth";
import { getVapid, notify } from "@/lib/notify";

export const dynamic = "force-dynamic";

export async function GET() {
  const v = await getVapid();
  return Response.json({ ok: true, publicKey: v.publicKey });
}

export async function POST(req: Request) {
  const u = await getUser();
  if (!u) return Response.json({ ok: false }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (b.action === "test") {
    await notify([u.id], "🔔 Lock-screen notifications enabled", "You'll now receive job alerts and messages even when the screen is off.", "/");
    return Response.json({ ok: true });
  }
  const s = b.subscription;
  if (!s?.endpoint || !s?.keys?.p256dh || !s?.keys?.auth) return Response.json({ ok: false, error: "Invalid subscription" });
  await db.insert(pushSubs).values({ userId: u.id, endpoint: s.endpoint, p256dh: s.keys.p256dh, auth: s.keys.auth })
    .onConflictDoUpdate({ target: pushSubs.endpoint, set: { userId: u.id, p256dh: s.keys.p256dh, auth: s.keys.auth } });
  return Response.json({ ok: true });
}
