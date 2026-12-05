import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { lp } from "@/lib/lang";

export const dynamic = "force-dynamic";

export default async function DispatchPage() {
  const u = await getUser();
  if (!u) redirect(await lp("/login?next=/dispatch"));
  const target = u.role === "admin" ? "/admin?tab=radio" : u.role === "partner" ? "/partner?tab=radio" : u.role === "staff" ? "/staff?tab=radio" : "/account?tab=messages";
  redirect(await lp(target));
}
