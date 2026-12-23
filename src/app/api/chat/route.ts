import { NextResponse } from "next/server";
import { appendChatMessage, getRoomMessages } from "@/lib/chat-store";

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
  return NextResponse.json(
    { ok: true, messages },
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
    const senderName = body.senderName?.trim() || "Pengunjung";
    const serviceSlug = body.serviceSlug?.trim() || undefined;
    const message = body.message?.trim() ?? "";

    if (!roomId || roomId.length < 6 || !message) {
      return NextResponse.json(
        { ok: false, message: "Pesan tidak boleh kosong." },
        { status: 400 }
      );
    }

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
