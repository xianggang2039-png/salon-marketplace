import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { services } from "@/db/schema";
import ServicesBrowser from "./ServicesBrowser";

export const dynamic = "force-dynamic";

export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ cat?: string; q?: string; home?: string }> }) {
  const sp = await searchParams;
  const all = await db.select().from(services).where(eq(services.active, true)).orderBy(asc(services.sort));
  return <ServicesBrowser services={all} initialCat={sp.cat || ""} initialQ={sp.q || ""} initialHome={!!sp.home} />;
}
