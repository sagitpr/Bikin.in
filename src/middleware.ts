import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_GATE_COOKIE_NAME,
  createAdminGateToken,
  getAdminLoginPath,
  verifyAdminGateToken,
  verifyAdminSessionToken,
} from "@/lib/admin-auth";

function applySecurityHeaders(response: NextResponse) {
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  return response;
}

function rewriteToNotFound(request: NextRequest) {
  const url = new URL("/__not_found__", request.url);
  return applySecurityHeaders(NextResponse.rewrite(url));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const cleanPath =
    pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const loginPath = getAdminLoginPath();
  const ua = request.headers.get("user-agent") ?? "";
  const sessionToken = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const gateToken = request.cookies.get(ADMIN_GATE_COOKIE_NAME)?.value;

  // 1. Sembunyikan /login standar agar selalu 404
  if (cleanPath === "/login" || cleanPath.startsWith("/login/")) {
    return rewriteToNotFound(request);
  }

  // 2. Gerbang rahasia (ADMIN_LOGIN_PATH) — langsung rewrite ke /login tanpa self-redirect
  if (loginPath && cleanPath === loginPath) {
    const session = await verifyAdminSessionToken(sessionToken, ua);
    if (session) {
      return applySecurityHeaders(
        NextResponse.redirect(new URL("/admin", request.url))
      );
    }

    const gateValid = await verifyAdminGateToken(gateToken, ua);
    const activeGateToken = gateValid
      ? (gateToken as string)
      : await createAdminGateToken(ua);

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-admin-gate-token", activeGateToken);

    const response = NextResponse.rewrite(new URL("/login", request.url), {
      request: { headers: requestHeaders },
    });

    if (!gateValid) {
      response.cookies.set(ADMIN_GATE_COOKIE_NAME, activeGateToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 15,
      });
    }

    return applySecurityHeaders(response);
  }

  // 3. Endpoint auth admin wajib memiliki gate cookie (kecuali logout)
  if (cleanPath.startsWith("/api/admin/auth")) {
    if (cleanPath === "/api/admin/auth/logout") {
      return applySecurityHeaders(NextResponse.next());
    }
    const gateValid = await verifyAdminGateToken(gateToken, ua);
    if (!gateValid) {
      return applySecurityHeaders(
        NextResponse.json({ ok: false, message: "Not found" }, { status: 404 })
      );
    }
    return applySecurityHeaders(NextResponse.next());
  }

  // 4. API admin lain wajib memiliki sesi admin valid
  if (cleanPath.startsWith("/api/admin")) {
    const session = await verifyAdminSessionToken(sessionToken, ua);
    if (!session) {
      return applySecurityHeaders(
        NextResponse.json(
          { ok: false, message: "Unauthorized. Akses admin ditolak." },
          { status: 401 }
        )
      );
    }
    return applySecurityHeaders(NextResponse.next());
  }

  // 5. Halaman /admin wajib memiliki sesi admin valid, jika tidak -> 404
  if (cleanPath.startsWith("/admin")) {
    const session = await verifyAdminSessionToken(sessionToken, ua);
    if (!session) {
      return rewriteToNotFound(request);
    }
    return applySecurityHeaders(NextResponse.next());
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|assets|favicon.ico|icon.svg|robots.txt|sitemap.xml).*)",
  ],
};
