import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import {
  escapeHtml,
  getAdminNotificationEmail,
  isValidEmail,
  sendEmail,
} from "@/lib/mailer";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as {
      clientEmail?: string;
      subject?: string;
      message?: string;
    };

    const clientEmail = body.clientEmail?.trim() ?? "";
    const subject = body.subject?.trim() ?? "";
    const message = body.message?.trim() ?? "";

    if (!isValidEmail(clientEmail)) {
      return NextResponse.json(
        { ok: false, message: "Alamat email pelanggan tidak valid." },
        { status: 400 }
      );
    }

    if (!subject || !message) {
      return NextResponse.json(
        {
          ok: false,
          message: "Subjek dan isi pesan wajib diisi.",
        },
        { status: 400 }
      );
    }

    const adminEmail = getAdminNotificationEmail();

    const result = await sendEmail({
      to: clientEmail,
      subject,
      replyTo: adminEmail,
      text: message,
      html: `
        <div style="font-family:sans-serif;line-height:1.7;color:#0f172a;max-width:600px;">
          <p style="margin:0;white-space:pre-line;">${escapeHtml(message)}</p>
        </div>
      `,
    });

    if (!result.sent && result.provider === "resend") {
      return NextResponse.json(
        {
          ok: false,
          message: result.error ?? "Gagal mengirim email ke pelanggan.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      sent: result.sent,
      provider: result.provider,
      message: result.sent
        ? `Email berhasil dikirim ke ${clientEmail}.`
        : "Simulasi dev berhasil (RESEND_API_KEY belum diisi di .env.local).",
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}
