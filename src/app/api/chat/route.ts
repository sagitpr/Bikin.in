import { NextResponse } from "next/server";
import {
  appendChatMessage,
  broadcastTypingEvent,
  getRoomMessages,
  isTypingActive,
  setTypingState,
} from "@/lib/chat-store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const roomId = searchParams.get("roomId")?.trim() ?? "";
  if (!roomId || roomId.length < 6) {
    return NextResponse.json(
      { ok: false, message: "roomId tidak valid." },
      { status: 400 }
    );
  }

  const messages = await getRoomMessages(roomId);
  const adminTyping = isTypingActive(roomId, "admin");
  return NextResponse.json(
    { ok: true, messages, adminTyping },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      roomId?: string;
      senderName?: string;
      serviceSlug?: string;
      message?: string;
    };

    const roomId = body.roomId?.trim() ?? "";
    const senderName = body.senderName?.trim() ?? "";
    const serviceSlug = body.serviceSlug?.trim() || undefined;
    const message = body.message?.trim() ?? "";

    if (!senderName || senderName.length < 2) {
      return NextResponse.json(
        { ok: false, message: "Masukkan nama asli Anda terlebih dahulu." },
        { status: 400 }
      );
    }

    if (!roomId || roomId.length < 6 || !message) {
      return NextResponse.json(
        { ok: false, message: "Pesan tidak boleh kosong." },
        { status: 400 }
      );
    }

    setTypingState(roomId, "client", false);
    const saved = await appendChatMessage({
      roomId,
      sender: "client",
      senderName,
      serviceSlug,
      message: message.slice(0, 2000),
    });

    return NextResponse.json(
      { ok: true, message: saved },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, message: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      roomId?: string;
      isTyping?: boolean;
    };
    const roomId = body.roomId?.trim() ?? "";
    if (!roomId || roomId.length < 6) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    await broadcastTypingEvent(roomId, "client", Boolean(body.isTyping));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
