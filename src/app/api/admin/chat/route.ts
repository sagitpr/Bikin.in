import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import {
  appendChatMessage,
  broadcastTypingEvent,
  getAllChatRooms,
  setTypingState,
} from "@/lib/chat-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const rooms = await getAllChatRooms();
  return NextResponse.json(
    { ok: true, rooms },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      roomId?: string;
      message?: string;
    };

    const roomId = body.roomId?.trim() ?? "";
    const message = body.message?.trim() ?? "";

    if (!roomId || !message) {
      return NextResponse.json(
        { ok: false, message: "Room dan pesan wajib diisi." },
        { status: 400 }
      );
    }

    setTypingState(roomId, "admin", false);
    const saved = await appendChatMessage({
      roomId,
      sender: "admin",
      senderName: "Service bikin.in",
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
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      roomId?: string;
      isTyping?: boolean;
    };
    const roomId = body.roomId?.trim() ?? "";
    if (!roomId) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    await broadcastTypingEvent(roomId, "admin", Boolean(body.isTyping));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
