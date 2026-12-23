import { NextResponse } from "next/server";
import { addOrder } from "@/lib/order-store";
import {
  escapeHtml,
  getAdminNotificationEmail,
  isValidEmail,
  sendEmail,
} from "@/lib/mailer";

function normalizeWhatsAppDigits(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      whatsapp?: string;
      deadline?: string;
      brief?: string;
    };

    const name = body.name?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const whatsapp = body.whatsapp?.trim() ?? "";
    const deadline = body.deadline?.trim() || "-";
    const brief = body.brief?.trim() ?? "";

    if (!name || !email || !whatsapp || !brief) {
      return NextResponse.json(
        {
          ok: false,
          message: "Nama, email, no. WhatsApp, dan brief wajib diisi.",
        },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { ok: false, message: "Format alamat email tidak valid." },
        { status: 400 }
      );
    }

    const waDigits = normalizeWhatsAppDigits(whatsapp);
    if (waDigits.length < 9 || waDigits.length > 16) {
      return NextResponse.json(
        { ok: false, message: "Nomor WhatsApp tidak valid." },
        { status: 400 }
      );
    }

    const adminEmail = getAdminNotificationEmail();
    const waLink = `https://wa.me/${waDigits}`;

    const savedOrder = await addOrder({
      name,
      email,
      whatsapp,
      contact: `${email} / ${whatsapp}`,
      category: "umum",
      deadline,
      brief,
    });

    const adminResult = await sendEmail({
      to: adminEmail,
      subject: `[Brief Baru bikin.in] dari ${name}`,
      replyTo: email,
      text: [
        `Brief baru masuk di bikin.in:`,
        `Nama: ${name}`,
        `Email: ${email}`,
        `No. WhatsApp: ${whatsapp} (${waLink})`,
        `Target Deadline: ${deadline}`,
        ``,
        `Detail Brief:`,
        brief,
      ].join("\n"),
      html: `
        <div style="font-family:sans-serif;line-height:1.6;color:#0f172a;max-width:600px;">
          <h2 style="margin:0 0 12px;">Brief Konsultasi Baru — bikin.in</h2>
          <p><strong>Nama:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>No. WhatsApp:</strong> <a href="${escapeHtml(waLink)}">${escapeHtml(whatsapp)}</a></p>
          <p><strong>Target Deadline:</strong> ${escapeHtml(deadline)}</p>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:16px 0;" />
          <p><strong>Detail Brief:</strong></p>
          <p style="white-space:pre-line;">${escapeHtml(brief)}</p>
        </div>
      `,
    });

    const clientResult = await sendEmail({
      to: email,
      subject: "Brief Anda Telah Diterima — bikin.in",
      replyTo: adminEmail,
      text: [
        `Halo ${name},`,
        ``,
        `Terima kasih telah menghubungi bikin.in. Brief konsultasi Anda sudah kami terima dan sedang ditinjau oleh Project Manager kami.`,
        `Kami akan menghubungi Anda melalui WhatsApp (${whatsapp}) atau email (${adminEmail}) untuk estimasi serta update progres pengerjaan.`,
        ``,
        `Ringkasan Brief Anda:`,
        `Target Deadline: ${deadline}`,
        brief,
        ``,
        `Salam hangat,`,
        `Tim bikin.in`,
      ].join("\n"),
      html: `
        <div style="font-family:sans-serif;line-height:1.6;color:#0f172a;max-width:600px;">
          <h2 style="margin:0 0 12px;">Brief Anda Telah Kami Terima</h2>
          <p>Halo <strong>${escapeHtml(name)}</strong>,</p>
          <p>Terima kasih telah menghubungi <strong>bikin.in</strong>. Brief Anda sudah masuk ke tim Project Manager kami untuk proses scoping dan estimasi.</p>
          <p>Kami akan menghubungi Anda melalui WhatsApp (<strong>${escapeHtml(whatsapp)}</strong>) atau email resmi kami (<strong>${escapeHtml(adminEmail)}</strong>) untuk menyampaikan estimasi dan update progres pengerjaan.</p>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px;margin:16px 0;">
            <p style="margin:0 0 6px;"><strong>Target Deadline:</strong> ${escapeHtml(deadline)}</p>
            <p style="margin:0;white-space:pre-line;">${escapeHtml(brief)}</p>
          </div>
          <p style="color:#475569;font-size:13px;">Balas email ini kapan saja jika ada tambahan detail atau lampiran.</p>
        </div>
      `,
    });

    return NextResponse.json({
      ok: true,
      orderId: savedOrder.id,
      receivedAt: new Date().toISOString(),
      adminNotified: adminResult.sent,
      clientNotified: clientResult.sent,
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}
