import { getSupabaseConfig, isSupabaseEnabled, supabaseRest } from "@/lib/supabase-rest";

export type ChatSender = "client" | "admin";

export interface ChatMessage {
  id: string;
  roomId: string;
  sender: ChatSender;
  senderName: string;
  serviceSlug?: string;
  message: string;
  createdAt: string;
}

export interface ChatRoomSummary {
  roomId: string;
  clientName: string;
  serviceSlug?: string;
  lastMessage: string;
  lastAt: string;
  messages: ChatMessage[];
}

interface SupabaseChatRow {
  id: string;
  room_id: string;
  sender: ChatSender;
  sender_name: string;
  service_slug: string | null;
  message: string;
  created_at: string;
}

const memoryRooms = new Map<string, ChatMessage[]>();

function mapRow(row: SupabaseChatRow): ChatMessage {
  return {
    id: row.id,
    roomId: row.room_id,
    sender: row.sender,
    senderName: row.sender_name,
    serviceSlug: row.service_slug ?? undefined,
    message: row.message,
    createdAt: row.created_at,
  };
}

async function broadcastChatMessage(msg: ChatMessage): Promise<void> {
  const { url, secretKey, enabled } = getSupabaseConfig();
  if (!enabled) return;

  const headers: Record<string, string> = {
    apikey: secretKey,
    "Content-Type": "application/json",
  };
  if (!secretKey.startsWith("sb_")) {
    headers["Authorization"] = `Bearer ${secretKey}`;
  }

  try {
    await fetch(`${url}/realtime/v1/api/broadcast`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        messages: [
          {
            topic: `chat-room-${msg.roomId}`,
            event: "new_message",
            payload: msg,
          },
          {
            topic: "chat-admin-feed",
            event: "new_message",
            payload: msg,
          },
        ],
      }),
    });
  } catch {
    // Ignore broadcast failures; DB persistence + polling fallback still work
  }
}

export async function getRoomMessages(roomId: string): Promise<ChatMessage[]> {
  if (isSupabaseEnabled()) {
    const res = await supabaseRest<SupabaseChatRow[]>(
      `chat_messages?room_id=eq.${encodeURIComponent(roomId)}&select=*&order=created_at.asc&limit=100`
    );
    if (res.ok && Array.isArray(res.data)) {
      return res.data.map(mapRow);
    }
  }
  return memoryRooms.get(roomId) ?? [];
}

export async function getAllChatRooms(): Promise<ChatRoomSummary[]> {
  let allMessages: ChatMessage[] = [];
  let loadedFromSupabase = false;

  if (isSupabaseEnabled()) {
    const res = await supabaseRest<SupabaseChatRow[]>(
      "chat_messages?select=*&order=created_at.asc&limit=500"
    );
    if (res.ok && Array.isArray(res.data)) {
      allMessages = res.data.map(mapRow);
      loadedFromSupabase = true;
    }
  }

  if (!loadedFromSupabase) {
    for (const msgs of memoryRooms.values()) {
      allMessages.push(...msgs);
    }
    allMessages.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  const byRoom = new Map<string, ChatMessage[]>();
  for (const msg of allMessages) {
    const list = byRoom.get(msg.roomId) ?? [];
    list.push(msg);
    byRoom.set(msg.roomId, list);
  }

  const summaries: ChatRoomSummary[] = [];
  for (const [roomId, msgs] of byRoom.entries()) {
    const last = msgs[msgs.length - 1];
    const firstClient = msgs.find((m) => m.sender === "client");
    summaries.push({
      roomId,
      clientName: firstClient?.senderName || "Pengunjung",
      serviceSlug: firstClient?.serviceSlug ?? last?.serviceSlug,
      lastMessage: last?.message ?? "",
      lastAt: last?.createdAt ?? "",
      messages: msgs,
    });
  }

  summaries.sort((a, b) => b.lastAt.localeCompare(a.lastAt));
  return summaries;
}

export async function appendChatMessage(input: {
  roomId: string;
  sender: ChatSender;
  senderName: string;
  serviceSlug?: string;
  message: string;
}): Promise<ChatMessage> {
  const msg: ChatMessage = {
    id: `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    roomId: input.roomId,
    sender: input.sender,
    senderName: input.senderName,
    serviceSlug: input.serviceSlug,
    message: input.message,
    createdAt: new Date().toISOString(),
  };

  let savedToSupabase = false;
  if (isSupabaseEnabled()) {
    const res = await supabaseRest("chat_messages", {
      method: "POST",
      prefer: "return=minimal",
      body: {
        id: msg.id,
        room_id: msg.roomId,
        sender: msg.sender,
        sender_name: msg.senderName,
        service_slug: msg.serviceSlug ?? null,
        message: msg.message,
        created_at: msg.createdAt,
      },
    });
    savedToSupabase = res.ok;
  }

  if (!savedToSupabase) {
    const existing = memoryRooms.get(msg.roomId) ?? [];
    memoryRooms.set(msg.roomId, [...existing, msg]);
  }

  await broadcastChatMessage(msg);
  return msg;
}
