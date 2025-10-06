import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isApp = pathname.startsWith("/dashboard") || pathname.startsWith("/invoices") || pathname.startsWith("/expenses");

  // Exemple simple: si pas de cookie de session BetterAuth -> redirect signin
  // (Selon BetterAuth, le cookie par défaut est défini; pour une logique fine,
  // consomme l'endpoint /api/auth/session ou utilise un helper serveur.)
  const hasSessionCookie = req.cookies.get("better-auth.session") || req.cookies.get("better-auth.session.sig");
  if (isApp && !hasSessionCookie) {
    const url = new URL("/signin", req.url);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/invoices/:path*", "/expenses/:path*"],
};