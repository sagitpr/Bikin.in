import { NextResponse } from "next/server";
import {
  createChallenge,
  getAdminGateValid,
  isAdminAuthConfigured,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const gateValid = await getAdminGateValid();
  if (!gateValid) {
    return NextResponse.json(
      { ok: false, message: "Not found" },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!isAdminAuthConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        message:
          "Konfigurasi keamanan admin (ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PIN, ADMIN_AUTH_SECRET) belum diatur di environment server.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const ua = request.headers.get("user-agent") ?? "";
  const challenge = await createChallenge(ua);

  if (!challenge) {
    return NextResponse.json(
      { ok: false, message: "Gagal membuat challenge verifikasi." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      configured: true,
      token: challenge.token,
      question: challenge.question,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
