import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_GATE_COOKIE_NAME,
  createAdminGateToken,
  getAdminLoginPath,
  verifyAdminAccessKey,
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
  const { pathname, searchParams } = request.nextUrl;
  const loginPath = getAdminLoginPath();
  const ua = request.headers.get("user-agent") ?? "";
  const sessionToken = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const gateToken = request.cookies.get(ADMIN_GATE_COOKIE_NAME)?.value;

  // 1. Sembunyikan /login standar agar selalu 404
  if (pathname === "/login" || pathname.startsWith("/login/")) {
    return rewriteToNotFound(request);
  }

  // 2. Gerbang rahasia (ADMIN_LOGIN_PATH + ADMIN_ACCESS_KEY)
  if (loginPath && pathname === loginPath) {
    const session = await verifyAdminSessionToken(sessionToken, ua);
    if (session) {
      return applySecurityHeaders(
        NextResponse.redirect(new URL("/admin", request.url))
      );
    }

    const accessParam = searchParams.get("access");
    if (accessParam && (await verifyAdminAccessKey(accessParam))) {
      const newGateToken = await createAdminGateToken(ua);
      const cleanUrl = new URL(loginPath, request.url);
      const response = NextResponse.redirect(cleanUrl);
      response.cookies.set(ADMIN_GATE_COOKIE_NAME, newGateToken, {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 15,
      });
      return applySecurityHeaders(response);
    }

    const gateValid = await verifyAdminGateToken(gateToken, ua);
    if (!gateValid) {
      return rewriteToNotFound(request);
    }

    return applySecurityHeaders(
      NextResponse.rewrite(new URL("/login", request.url))
    );
  }

  // 3. Endpoint auth admin wajib memiliki gate cookie (kecuali logout)
  if (pathname.startsWith("/api/admin/auth")) {
    if (pathname === "/api/admin/auth/logout") {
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
  if (pathname.startsWith("/api/admin")) {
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
  if (pathname.startsWith("/admin")) {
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
