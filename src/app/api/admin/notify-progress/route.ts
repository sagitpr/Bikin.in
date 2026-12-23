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
      clientName?: string;
      projectTitle?: string;
      statusLabel?: string;
      progressNote?: string;
    };

    const clientEmail = body.clientEmail?.trim() ?? "";
    const clientName = body.clientName?.trim() || "Klien";
    const projectTitle = body.projectTitle?.trim() ?? "";
    const statusLabel = body.statusLabel?.trim() || "Sedang Dikerjakan";
    const progressNote = body.progressNote?.trim() ?? "";

    if (!isValidEmail(clientEmail)) {
      return NextResponse.json(
        { ok: false, message: "Alamat email klien tidak valid." },
        { status: 400 }
      );
    }

    if (!projectTitle || !progressNote) {
      return NextResponse.json(
        {
          ok: false,
          message: "Nama proyek dan catatan progres wajib diisi.",
        },
        { status: 400 }
      );
    }

    const adminEmail = getAdminNotificationEmail();

    const result = await sendEmail({
      to: clientEmail,
      subject: `[Update Progres] ${projectTitle} — ${statusLabel} | bikin.in`,
      replyTo: adminEmail,
      text: [
        `Halo ${clientName},`,
        ``,
        `Berikut pembaruan progres proyek Anda di bikin.in:`,
        `Proyek: ${projectTitle}`,
        `Status Saat Ini: ${statusLabel}`,
        ``,
        `Catatan Progres:`,
        progressNote,
        ``,
        `Jika ada masukan atau revisi, silakan balas langsung email ini (${adminEmail}).`,
        ``,
        `Salam,`,
        `Tim bikin.in`,
      ].join("\n"),
      html: `
        <div style="font-family:sans-serif;line-height:1.6;color:#0f172a;max-width:600px;">
          <h2 style="margin:0 0 10px;">Update Progres Proyek — bikin.in</h2>
          <p>Halo <strong>${escapeHtml(clientName)}</strong>,</p>
          <p>Berikut pembaruan terbaru terkait pengerjaan proyek Anda:</p>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px;margin:16px 0;">
            <p style="margin:0 0 6px;"><strong>Proyek:</strong> ${escapeHtml(projectTitle)}</p>
            <p style="margin:0 0 12px;"><strong>Status:</strong> ${escapeHtml(statusLabel)}</p>
            <p style="margin:0;white-space:pre-line;">${escapeHtml(progressNote)}</p>
          </div>
          <p style="color:#475569;font-size:13px;">Balas email ini ke <strong>${escapeHtml(adminEmail)}</strong> jika ada tanggapan atau revisi.</p>
        </div>
      `,
    });

    if (!result.sent && result.provider === "resend") {
      return NextResponse.json(
        {
          ok: false,
          message: result.error ?? "Gagal mengirim email ke klien.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      sent: result.sent,
      provider: result.provider,
      message: result.sent
        ? `Update progres berhasil dikirim ke ${clientEmail}.`
        : `Simulasi dev berhasil (RESEND_API_KEY belum diisi di .env.local, cek console server).`,
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}
