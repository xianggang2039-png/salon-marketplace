import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { partners, radioGroups, radioMembers, radioSessions, users } from "@/db/schema";
import type { User } from "./auth";

export type RadioContact = { id: number; name: string; avatar: string; role: string; title: string; onDuty: boolean; partnerId: number | null };
export type RadioGroup = { id: number; partnerId: number; name: string; description: string; memberCount: number };

export function isRadioRole(u: User | null): u is User {
  return !!u && ["admin", "partner", "staff"].includes(u.role);
}

/** Groups the user belongs to. Empty for staff who have not been added by the platform admin. */
async function myGroups(userId: number) {
  const rows = await db
    .select({ g: radioGroups, partnerName: partners.name })
    .from(radioMembers)
    .innerJoin(radioGroups, eq(radioGroups.id, radioMembers.groupId))
    .leftJoin(partners, eq(partners.id, radioGroups.partnerId))
    .where(eq(radioMembers.userId, userId));
  return rows.map((r) => ({ ...r.g, partnerName: r.partnerName || "", memberCount: 0 }));
}

/** Group members the user may talk to (same group only). */
async function myPeers(userId: number, groupIds: number[]) {
  if (!groupIds.length) return [] as RadioContact[];
  const rows = await db
    .select({ u: users, groupId: radioMembers.groupId })
    .from(radioMembers)
    .innerJoin(users, eq(users.id, radioMembers.userId))
    .where(and(inArray(radioMembers.groupId, groupIds), eq(users.active, true)));
  const seen = new Map<number, RadioContact & { groupIds: number[] }>();
  for (const r of rows) {
    const existing = seen.get(r.u.id) || { id: r.u.id, name: r.u.name, avatar: r.u.avatar, role: r.u.role, title: r.u.title, onDuty: r.u.onDuty, partnerId: r.u.partnerId, groupIds: [] as number[] };
    existing.groupIds.push(r.groupId);
    seen.set(r.u.id, existing);
  }
  return Array.from(seen.values()).filter((x) => x.id !== userId).map(({ groupIds: _g, ...rest }) => ({ ...rest, title: rest.role === "admin" ? "Platform admin" : rest.title }));
}

export type RadioScope = {
  groups: RadioGroup[];
  contacts: RadioContact[];
  allGroups: RadioGroup[];
  admins: { id: number; name: string; avatar: string }[];
  session: LiveSession | null;
};

export type LiveSession = { id: number; groupId: number; startedBy: number; title: string; startedAt: string };

/** The newest live dispatch session visible to these groups, if any. */
async function liveSession(groupIds: number[]): Promise<LiveSession | null> {
  const ids = groupIds.length ? groupIds : [-1];
  const [row] = await db
    .select()
    .from(radioSessions)
    .where(and(eq(radioSessions.status, "live"), inArray(radioSessions.groupId, ids)))
    .orderBy(desc(radioSessions.startedAt))
    .limit(1);
  if (!row) return null;
  return { id: row.id, groupId: row.groupId, startedBy: row.startedBy, title: row.title, startedAt: row.startedAt.toISOString() };
}

/** A group both people belong to — used to route private voice notes. */
export async function sharedGroupId(a: number, b: number) {
  const mine = await memberGroupIds(a);
  if (!mine.length) return null;
  const theirs = await memberGroupIds(b);
  return mine.find((g) => theirs.includes(g)) ?? null;
}

export async function radioScope(u: User): Promise<RadioScope> {
  if (u.role === "admin") {
    const rows = await db
      .select({ g: radioGroups, partnerName: partners.name, memberCount: sql<number>`(select count(*)::int from radio_members m where m.group_id = ${radioGroups.id})` })
      .from(radioGroups)
      .leftJoin(partners, eq(partners.id, radioGroups.partnerId))
      .orderBy(radioGroups.name);
    const groups: RadioGroup[] = rows.map((r) => ({ id: r.g.id, partnerId: r.g.partnerId, name: r.g.name, description: r.g.description, memberCount: r.memberCount }));
    const memberIds = (await db.select({ userId: radioMembers.userId }).from(radioMembers)).map((x) => x.userId);
    const unique = Array.from(new Set(memberIds));
    const people = unique.length ? await db.select({ id: users.id, name: users.name, avatar: users.avatar, role: users.role, title: users.title, onDuty: users.onDuty, partnerId: users.partnerId }).from(users).where(inArray(users.id, unique)) : [];
    return {
      groups,
      allGroups: groups,
      contacts: people.map((p) => ({ ...p, title: p.role === "admin" ? "Platform admin" : p.title })) as RadioContact[],
      admins: (await db.select({ id: users.id, name: users.name, avatar: users.avatar }).from(users).where(and(eq(users.role, "admin"), eq(users.active, true)))),
      session: await liveSession(groups.map((g) => g.id)),
    };
  }
  const mine = await myGroups(u.id);
  const groupIds = mine.map((g) => g.id);
  const counts = groupIds.length ? await db.select({ groupId: radioMembers.groupId, n: sql<number>`count(*)::int` }).from(radioMembers).where(inArray(radioMembers.groupId, groupIds)).groupBy(radioMembers.groupId) : [];
  const groups: RadioGroup[] = mine.map((g) => ({ id: g.id, partnerId: g.partnerId, name: g.name, description: g.description, memberCount: counts.find((c) => c.groupId === g.id)?.n || 0 }));
  const admins = (await db.select({ id: users.id, name: users.name, avatar: users.avatar }).from(users).where(and(eq(users.role, "admin"), eq(users.active, true))));
  return {
    groups,
    allGroups: u.role === "partner" ? groups : [],
    contacts: [...(await myPeers(u.id, groupIds))],
    admins,
    session: await liveSession(groupIds),
  };
}

export async function memberGroupIds(userId: number) {
  const rows = await db.select({ groupId: radioMembers.groupId }).from(radioMembers).where(eq(radioMembers.userId, userId));
  return rows.map((r) => r.groupId);
}

/** Can this user speak in this group? Admins manage everything; others must be a member. */
export async function canSpeakInGroup(u: User, groupId: number) {
  const [group] = await db.select().from(radioGroups).where(eq(radioGroups.id, groupId));
  if (!group) return false;
  if (u.role === "admin") return true;
  const ids = await memberGroupIds(u.id);
  return ids.includes(groupId);
}

/** Can these two users talk directly? They must share at least one group. */
export async function canDirect(u: User, otherId: number) {
  if (u.id === otherId) return false;
  const mine = await memberGroupIds(u.id);
  const theirs = await memberGroupIds(otherId);
  return mine.some((g) => theirs.includes(g)) || (u.role === "admin" && (await memberGroupIds(otherId)).length > 0);
}

export function radioHome(role: string) {
  return role === "admin" ? "/admin?tab=radio" : role === "partner" ? "/partner?tab=radio" : "/staff?tab=radio";
}
