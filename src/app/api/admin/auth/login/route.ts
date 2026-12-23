import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_GATE_COOKIE_NAME,
  ADMIN_SESSION_TTL_SECONDS,
  createAdminSessionToken,
  getAdminGateValid,
  isAdminAuthConfigured,
  verifyAdminCredentials,
  verifyChallengeToken,
} from "@/lib/admin-auth";
import {
  checkRateLimit,
  clearLoginFailures,
  consumeChallengeNonce,
  getClientKey,
  logAdminAuditEvent,
  recordLoginFailure,
} from "@/lib/admin-rate-limit";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return true;
  try {
    const parsed = new URL(origin);
    return parsed.host === host;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const gateValid = await getAdminGateValid();
  if (!gateValid) {
    return NextResponse.json(
      { ok: false, message: "Not found" },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { ok: false, message: "Permintaan lintas origin ditolak." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!isAdminAuthConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        message: "Konfigurasi keamanan admin belum lengkap di server.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const ip =
    request.headers.get("x-forwarded-for") ??
    request.headers.get("x-real-ip") ??
    "local";
  const ua = request.headers.get("user-agent") ?? "";
  const clientKey = getClientKey(ip, ua);

  const rate = await checkRateLimit(clientKey);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        locked: true,
        retryAfterSeconds: rate.retryAfterSeconds,
        message: `Terlalu banyak percobaan gagal. Akses dikunci sementara (${rate.retryAfterSeconds} detik).`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  let body: {
    username?: string;
    password?: string;
    pin?: string;
    challengeToken?: string;
    challengeAnswer?: string;
    honeypot?: string;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { ok: false, message: "Format permintaan tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Honeypot anti-bot trap
  if (body.honeypot && body.honeypot.trim().length > 0) {
    await delay(700);
    await recordLoginFailure(clientKey, 2);
    await logAdminAuditEvent({
      eventType: "login_honeypot",
      clientIp: ip,
      userAgent: ua,
      detail: "Honeypot field filled",
    });
    return NextResponse.json(
      { ok: false, message: "Verifikasi keamanan gagal." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const username = body.username?.trim() ?? "";
  const password = body.password ?? "";
  const pin = body.pin?.trim() ?? "";
  const challengeToken = body.challengeToken ?? "";
  const challengeAnswer = body.challengeAnswer ?? "";

  if (!username || !password || !/^\d{6}$/.test(pin) || !challengeToken || !challengeAnswer) {
    return NextResponse.json(
      {
        ok: false,
        message: "Email/ID Admin, password, PIN 6 digit, dan verifikasi wajib diisi.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const challengeCheck = await verifyChallengeToken({
    token: challengeToken,
    answerInput: challengeAnswer,
    userAgent: ua,
  });

  if (!challengeCheck.ok || !challengeCheck.nonce) {
    await delay(500);
    const fail = await recordLoginFailure(clientKey, 1);
    await logAdminAuditEvent({
      eventType: "login_challenge_failed",
      clientIp: ip,
      userAgent: ua,
      detail: challengeCheck.reason ?? "Invalid challenge",
    });
    return NextResponse.json(
      {
        ok: false,
        locked: fail.locked,
        retryAfterSeconds: fail.retryAfterSeconds,
        remainingAttempts: fail.remainingAttempts,
        message: challengeCheck.reason ?? "Verifikasi anti-bot gagal.",
      },
      {
        status: fail.locked ? 429 : 401,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }

  const nonceConsumed = await consumeChallengeNonce(challengeCheck.nonce);
  if (!nonceConsumed) {
    await delay(500);
    const fail = await recordLoginFailure(clientKey, 1);
    await logAdminAuditEvent({
      eventType: "login_nonce_replay",
      clientIp: ip,
      userAgent: ua,
      detail: "Challenge nonce already consumed",
    });
    return NextResponse.json(
      {
        ok: false,
        locked: fail.locked,
        retryAfterSeconds: fail.retryAfterSeconds,
        remainingAttempts: fail.remainingAttempts,
        message: "Token verifikasi sudah digunakan. Muat ulang challenge.",
      },
      {
        status: fail.locked ? 429 : 401,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }

  const credCheck = await verifyAdminCredentials({ username, password, pin });
  if (!credCheck.ok) {
    await delay(600);
    const fail = await recordLoginFailure(clientKey, 1);
    await logAdminAuditEvent({
      eventType: fail.locked ? "login_locked" : "login_failed",
      clientIp: ip,
      userAgent: ua,
      detail: `Failed attempt for ${username} (remaining: ${fail.remainingAttempts})`,
    });
    return NextResponse.json(
      {
        ok: false,
        locked: fail.locked,
        retryAfterSeconds: fail.retryAfterSeconds,
        remainingAttempts: fail.remainingAttempts,
        message: fail.locked
          ? `Percobaan gagal melebihi batas. Dikunci selama ${fail.retryAfterSeconds} detik.`
          : `Kredensial atau PIN 6 digit salah. Sisa percobaan: ${fail.remainingAttempts}.`,
      },
      {
        status: fail.locked ? 429 : 401,
        headers: {
          ...(fail.locked
            ? { "Retry-After": String(fail.retryAfterSeconds) }
            : {}),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  await clearLoginFailures(clientKey);
  await logAdminAuditEvent({
    eventType: "login_success",
    clientIp: ip,
    userAgent: ua,
    detail: `Admin logged in: ${username}`,
  });

  const sessionToken = await createAdminSessionToken(username, ua);

  const response = NextResponse.json(
    { ok: true, redirectTo: "/admin" },
    { headers: { "Cache-Control": "no-store" } }
  );

  response.cookies.set(ADMIN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  });

  response.cookies.set(ADMIN_GATE_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  return response;
}
