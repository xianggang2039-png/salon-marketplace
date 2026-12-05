import { NextResponse, type NextRequest } from "next/server";
import { splitPath } from "@/lib/i18n";

/**
 * Two things live in the URL so they survive every navigation without relying on cookies or browser storage:
 *   /zh/…  /ar/…      the visitor's language
 *   /~<session>/…     the signed-in session, only when the browser refused the login cookie (embedded previews)
 */
export function proxy(req: NextRequest) {
  const { sid, ui, rest } = splitPath(req.nextUrl.pathname);
  const headers = new Headers(req.headers);
  headers.set("x-lang", ui);
  if (sid) headers.set("x-sid", sid);
  else headers.delete("x-sid");
  if (sid || ui !== "en") {
    const url = req.nextUrl.clone();
    url.pathname = rest.split(/[?#]/)[0] || "/";
    return NextResponse.rewrite(url, { request: { headers } });
  }
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|images|favicon.ico|sw.js|manifest.json|icon.svg|.*\\.(?:png|jpg|jpeg|svg|webp|ico|txt|xml)$).*)"],
};
