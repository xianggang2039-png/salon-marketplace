import { and, desc, eq, inArray, or, sql } from "drizzle-orm";
import { randomUUID } from "crypto";
import { db } from "@/db";
import { partners, radioGroups, radioMembers, radioMessages, radioSessions, users, voiceCalls } from "@/db/schema";
import { getAuth } from "@/lib/auth";
import { adminIds, notify } from "@/lib/notify";
import { canDirect, canSpeakInGroup, isRadioRole, memberGroupIds, radioScope, sharedGroupId } from "@/lib/radio";

const ok = (x: Record<string, unknown> = {}) => Response.json({ ok: true, ...x });
const fail = (error: string, status = 400) => Response.json({ ok: false, error }, { status });
const num = (v: unknown) => Number(v) || 0;
const parseIce = (s: string) => { try { return JSON.parse(s || "[]"); } catch { return []; } };

async function actor() {
  const { user } = await getAuth();
  return isRadioRole(user) ? user : null;
}

async function callFor(u: { id: number }, id: string) {
  const [call] = await db.select().from(voiceCalls).where(and(eq(voiceCalls.id, id), or(eq(voiceCalls.callerId, u.id), eq(voiceCalls.calleeId, u.id))));
  return call || null;
}

export async function GET(req: Request) {
  const u = await actor();
  if (!u) return fail("Sign in to use dispatch radio", 401);
  const url = new URL(req.url);
  const channel = url.searchParams.get("channel") || "";
  const after = num(url.searchParams.get("after"));
  const scope = await radioScope(u);
  const groupIds = scope.groups.map((g) => g.id);

  let where = and(sql`${radioMessages.id} > ${after}`);
  if (channel.startsWith("group:")) {
    const id = num(channel.slice(6));
    if (!(await canSpeakInGroup(u, id))) return fail("You are not a member of this dispatch group", 403);
    where = and(where, eq(radioMessages.groupId, id), sql`${radioMessages.recipientId} is null`);
  } else if (channel.startsWith("direct:")) {
    const other = num(channel.slice(7));
    if (!(await canDirect(u, other))) return fail("You can only talk to members of your dispatch group", 403);
    where = and(
      where,
      or(
        and(eq(radioMessages.senderId, u.id), eq(radioMessages.recipientId, other)),
        and(eq(radioMessages.senderId, other), eq(radioMessages.recipientId, u.id))
      )
    );
  } else {
    where = and(where, inArray(radioMessages.groupId, groupIds.length ? groupIds : [-1]), sql`${radioMessages.recipientId} is null`);
  }

  const rows = await db.select().from(radioMessages).where(where).orderBy(desc(radioMessages.id)).limit(60);
  const senderIds = Array.from(new Set(rows.map((r) => r.senderId).concat([u.id])));
  const people = await db.select({ id: users.id, name: users.name, avatar: users.avatar, role: users.role, title: users.title, onDuty: users.onDuty, partnerId: users.partnerId }).from(users).where(inArray(users.id, senderIds));
  const calls = await db.select().from(voiceCalls).where(and(or(eq(voiceCalls.callerId, u.id), eq(voiceCalls.calleeId, u.id)), inArray(voiceCalls.status, ["ringing", "active"]), sql`${voiceCalls.createdAt} > ${new Date(Date.now() - 2 * 3600000)}`)).orderBy(desc(voiceCalls.createdAt)).limit(8);
  return ok({
    me: { id: u.id, name: u.name, role: u.role, partnerId: u.partnerId, hasRadio: scope.groups.length > 0 || u.role === "admin" },
    groups: scope.groups,
    allGroups: scope.allGroups,
    contacts: scope.contacts,
    admins: scope.admins,
    session: scope.session,
    messages: rows.reverse().map((m) => ({ ...m, mine: m.senderId === u.id, senderName: people.find((p) => p.id === m.senderId)?.name || "Team", senderAvatar: people.find((p) => p.id === m.senderId)?.avatar || "" })),
    calls: calls.map((c) => ({ ...c, callerIce: parseIce(c.callerIce), calleeIce: parseIce(c.calleeIce) })),
  });
}

export async function POST(req: Request) {
  const u = await actor();
  if (!u) return fail("Sign in to use dispatch radio", 401);
  const b = await req.json().catch(() => ({})) as Record<string, unknown>;
  try {
    /* ---------- group management: platform admin only ---------- */
    if (b.action === "group.save") {
      if (u.role !== "admin") return fail("Only the platform admin can create or rename dispatch groups", 403);
      const name = String(b.name || "").trim().slice(0, 80);
      if (!name) return fail("A group name is required");
      const description = String(b.description || "").slice(0, 200);
      const partnerId = num(b.partnerId) || null;
      if (b.id) {
        const [group] = await db.select().from(radioGroups).where(eq(radioGroups.id, num(b.id)));
        if (!group) return fail("Group not found", 404);
        const set: Partial<typeof radioGroups.$inferInsert> = { name, description };
        if (partnerId) set.partnerId = partnerId;
        await db.update(radioGroups).set(set).where(eq(radioGroups.id, group.id));
        return ok();
      }
      const [created] = await db.insert(radioGroups).values({ name, description, partnerId: partnerId || 0, createdBy: u.id }).returning();
      return ok({ group: created });
    }

    if (b.action === "group.delete") {
      if (u.role !== "admin") return fail("Only the platform admin can delete dispatch groups", 403);
      const id = num(b.id);
      const [group] = await db.select().from(radioGroups).where(eq(radioGroups.id, id));
      if (!group) return fail("Group not found", 404);
      await db.delete(radioMembers).where(eq(radioMembers.groupId, id));
      await db.delete(radioMessages).where(eq(radioMessages.groupId, id));
      await db.delete(radioGroups).where(eq(radioGroups.id, id));
      return ok();
    }

    if (b.action === "member.add") {
      if (u.role !== "admin") return fail("Only the platform admin can add radio members", 403);
      const groupId = num(b.groupId);
      const userIds: number[] = Array.isArray(b.userIds) ? b.userIds.map(num).filter(Boolean) : [num(b.userId)].filter(Boolean);
      if (!groupId || !userIds.length) return fail("Choose a group and at least one member");
      const [group] = await db.select().from(radioGroups).where(eq(radioGroups.id, groupId));
      if (!group) return fail("Group not found", 404);
      const candidates = await db.select({ id: users.id, name: users.name, role: users.role, partnerId: users.partnerId, active: users.active }).from(users).where(inArray(users.id, userIds));
      if (candidates.length !== userIds.length) return fail("Some selected users do not exist");
      for (const c of candidates) {
        if (c.role === "customer") return fail("Radio members must be staff, partners or admins");
        if (group.partnerId && c.partnerId !== group.partnerId && c.role !== "admin") return fail(`Add ${c.name} to their own salon group first`);
      }
      for (const c of candidates) await db.insert(radioMembers).values({ groupId, userId: c.id, addedBy: u.id }).onConflictDoNothing();
      await notify(userIds, `📻 Dispatch access granted`, `You were added to “${group.name}”.`, "/dispatch");
      return ok({ added: candidates.length });
    }

    if (b.action === "member.remove") {
      if (u.role !== "admin") return fail("Only the platform admin can remove radio members", 403);
      const groupId = num(b.groupId);
      const userId = num(b.userId);
      await db.delete(radioMembers).where(and(eq(radioMembers.groupId, groupId), eq(radioMembers.userId, userId)));
      await notify([userId], "📻 Dispatch access updated", "You were removed from a dispatch group.", "/dispatch");
      return ok();
    }

    if (b.action === "group.members") {
      const groupId = num(b.groupId);
      if (!(await canSpeakInGroup(u, groupId))) return fail("You are not a member of this dispatch group", 403);
      const rows = await db
        .select({ id: users.id, name: users.name, avatar: users.avatar, role: users.role, title: users.title, onDuty: users.onDuty, partnerId: users.partnerId, addedAt: radioMembers.addedAt })
        .from(radioMembers)
        .innerJoin(users, eq(users.id, radioMembers.userId))
        .where(eq(radioMembers.groupId, groupId));
      return ok({ members: rows });
    }

    if (b.action === "admin.people") {
      if (u.role !== "admin") return fail("Only the platform admin pulls dispatch groups", 403);
      const rows = await db
        .select({ id: users.id, name: users.name, avatar: users.avatar, role: users.role, title: users.title, onDuty: users.onDuty, partnerId: users.partnerId })
        .from(users)
        .where(and(eq(users.active, true), inArray(users.role, ["staff", "partner", "admin"])))
        .orderBy(users.name);
      return ok({ people: rows.filter((r) => r.id !== u.id) });
    }

    if (b.action === "admin.candidates") {
      if (u.role !== "admin") return fail("Only the platform admin manages radio membership", 403);
      const groupId = num(b.groupId);
      const existing = new Set((await db.select({ userId: radioMembers.userId }).from(radioMembers).where(eq(radioMembers.groupId, groupId))).map((x) => x.userId));
      const [group] = await db.select().from(radioGroups).where(eq(radioGroups.id, groupId));
      const rows = await db.select({ id: users.id, name: users.name, avatar: users.avatar, role: users.role, partnerId: users.partnerId }).from(users).where(and(eq(users.active, true), inArray(users.role, ["staff", "partner", "admin"])));
      return ok({ candidates: rows.filter((r) => !existing.has(r.id)).filter((r) => r.role === "admin" || !group?.partnerId || r.partnerId === group.partnerId) });
    }

    /* ---------- live dispatch sessions: the platform admin pulls a group at once ---------- */
    if (b.action === "session.start") {
      if (u.role !== "admin") return fail("Only the platform admin can pull a dispatch group", 403);
      const userIds: number[] = Array.isArray(b.userIds) ? Array.from(new Set(b.userIds.map(num).filter(Boolean))) : [];
      if (!userIds.length) return fail("Choose at least one staff member to pull in");
      const candidates = await db
        .select({ id: users.id, name: users.name, role: users.role, partnerId: users.partnerId, active: users.active })
        .from(users)
        .where(inArray(users.id, userIds));
      const eligible = candidates.filter((c) => c.active && c.role !== "customer");
      if (!eligible.length) return fail("Radio members must be staff, partners or admins");

      let groupId = num(b.groupId) || 0;
      const title = String(b.title || "").trim().slice(0, 80);
      if (groupId) {
        const [group] = await db.select().from(radioGroups).where(eq(radioGroups.id, groupId));
        if (!group) return fail("Group not found", 404);
      } else {
        /* one-tap ad-hoc group: "总台对讲 · 12-06 21:40" */
        const stamp = new Date().toLocaleString("en-GB", { timeZone: "Asia/Dubai", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).replace(/,/g, "");
        const name = (title || `Dispatch ${stamp}`).slice(0, 80);
        const pid = num(b.partnerId) || eligible.find((c) => c.partnerId)?.partnerId || 0;
        const [created] = await db.insert(radioGroups).values({ name, description: "Live dispatch pulled by the platform admin", partnerId: pid, createdBy: u.id }).returning();
        groupId = created.id;
      }

      for (const c of eligible) await db.insert(radioMembers).values({ groupId, userId: c.id, addedBy: u.id }).onConflictDoNothing();
      await db.update(radioSessions).set({ status: "ended", endedAt: new Date() }).where(and(eq(radioSessions.groupId, groupId), eq(radioSessions.status, "live")));
      const [group] = await db.select().from(radioGroups).where(eq(radioGroups.id, groupId));
      const [session] = await db.insert(radioSessions).values({ groupId, startedBy: u.id, title: group?.name || title || "Dispatch", status: "live" }).returning();
      await notify(
        eligible.map((c) => c.id),
        `📻 ${group?.name || "Dispatch"} · live now`,
        `${u.name} pulled you into the dispatch channel — open to listen and talk.`,
        "/dispatch"
      );
      return ok({ session: { id: session.id, groupId, startedBy: u.id, title: session.title, startedAt: session.startedAt.toISOString() }, group, pulled: eligible.length });
    }

    if (b.action === "session.end") {
      const groupId = num(b.groupId) || num(b.id);
      if (!groupId) return fail("Which group?");
      if (u.role !== "admin" && !(await memberGroupIds(u.id)).includes(groupId)) return fail("You are not a member of this dispatch group", 403);
      const live = await db.select().from(radioSessions).where(and(eq(radioSessions.groupId, groupId), eq(radioSessions.status, "live")));
      if (!live.length) return ok({ ended: 0 });
      await db.update(radioSessions).set({ status: "ended", endedAt: new Date() }).where(and(eq(radioSessions.groupId, groupId), eq(radioSessions.status, "live")));
      const memberRows = await db.select({ userId: radioMembers.userId }).from(radioMembers).where(eq(radioMembers.groupId, groupId));
      await notify(memberRows.map((m) => m.userId).filter((id) => id !== u.id), "📻 Dispatch ended", `${u.name} closed the live channel.`, "/dispatch");
      return ok({ ended: live.length });
    }

    /* ---------- talking ---------- */
    if (b.action === "send") {
      let groupId = num(b.groupId);
      const recipientId = b.recipientId ? num(b.recipientId) : null;
      if (!groupId && recipientId) {
        /* private voice note: route it through a group the two of you share */
        const shared = await sharedGroupId(u.id, recipientId);
        if (!shared) return fail("You can only message members of your dispatch group", 403);
        groupId = shared;
      }
      if (!groupId || !(await canSpeakInGroup(u, groupId))) return fail("Only added members can speak in this dispatch group", 403);
      const kind = b.kind === "text" ? "text" : "audio";
      const audio = String(b.audio || "");
      const body = String(b.body || "").trim().slice(0, 1000);
      const duration = Math.min(60, Math.max(0, num(b.duration)));
      if (kind === "audio" && (!audio.startsWith("data:audio/") || audio.length > 3000000)) return fail("Voice note must be an audio clip under 2 MB");
      if (kind === "text" && !body) return fail("Write a dispatch note first");
      const [group] = await db.select().from(radioGroups).where(eq(radioGroups.id, groupId));
      if (!group) return fail("Group not found", 404);
      if (recipientId && !(await canDirect(u, recipientId))) return fail("You can only message members of your dispatch group", 403);
      const [message] = await db.insert(radioMessages).values({ senderId: u.id, groupId, recipientId, kind, audio, body, duration }).returning();
      const memberRows = await db.select({ userId: radioMembers.userId }).from(radioMembers).where(eq(radioMembers.groupId, groupId));
      let targets = memberRows.map((m) => m.userId).filter((id) => id !== u.id);
      if (recipientId) targets = [recipientId];
      const title = recipientId ? (kind === "audio" ? `📻 Private voice from ${u.name}` : `📻 ${u.name}`) : (kind === "audio" ? `📻 ${group.name} · voice from ${u.name}` : `📻 ${group.name} · ${u.name}`);
      const text = kind === "audio" ? "Voice note — tap to listen" : body.slice(0, 140);
      await notify(targets, title, text, "/dispatch");
      return ok({ message });
    }

    if (b.action === "call.start") {
      const calleeId = num(b.calleeId);
      if (!(await canDirect(u, calleeId))) return fail("You can only call members of your dispatch group", 403);
      const offer = String(b.offer || "");
      if (!offer || offer.length > 120000) return fail("Invalid call offer");
      const [call] = await db.insert(voiceCalls).values({ id: randomUUID(), callerId: u.id, calleeId, offer }).returning();
      await notify([calleeId], `📞 Voice call from ${u.name}`, "Tap to answer the private call", "/dispatch");
      return ok({ call });
    }

    const call = await callFor(u, String(b.callId || ""));
    if (!call) return fail("Call not found", 404);
    if (b.action === "call.answer") {
      if (call.calleeId !== u.id || call.status !== "ringing") return fail("This call is no longer ringing");
      const answer = String(b.answer || "");
      if (!answer || answer.length > 120000) return fail("Invalid call answer");
      await db.update(voiceCalls).set({ answer, status: "active", answeredAt: new Date() }).where(eq(voiceCalls.id, call.id));
      return ok();
    }
    if (b.action === "call.ice") {
      const candidate = b.candidate;
      if (!candidate || typeof candidate !== "object") return fail("Invalid ICE candidate");
      const isCaller = call.callerId === u.id;
      const key = isCaller ? "callerIce" : "calleeIce";
      const current = parseIce(isCaller ? call.callerIce : call.calleeIce);
      if (current.length < 80) current.push(candidate);
      await db.update(voiceCalls).set({ [key]: JSON.stringify(current) }).where(eq(voiceCalls.id, call.id));
      return ok();
    }
    if (b.action === "call.end") {
      const status = call.status === "ringing" && call.calleeId === u.id ? "declined" : "ended";
      await db.update(voiceCalls).set({ status, endedAt: new Date() }).where(eq(voiceCalls.id, call.id));
      const other = call.callerId === u.id ? call.calleeId : call.callerId;
      await notify([other], status === "declined" ? "Call declined" : "Call ended", u.name, "/dispatch");
      return ok();
    }
    return fail("Unknown action");
  } catch (e) {
    return fail((e as Error).message || "Radio error", 500);
  }
}
