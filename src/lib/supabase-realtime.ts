"use client";

import type { ChatMessage } from "@/lib/chat-store";

const DEFAULT_SUPABASE_HOST = "bsbfbfebhhneauzlteyo.supabase.co";
const DEFAULT_PUBLISHABLE_KEY =
  "sb_publishable_nEzZn25pJRWFu2RxaTNbsg_DmFhp4Xw";

export interface TypingEventPayload {
  roomId: string;
  sender: "client" | "admin";
  isTyping: boolean;
}

export interface RealtimeSubscription {
  unsubscribe: () => void;
  sendTyping: (payload: TypingEventPayload) => void;
}

export function subscribeRealtimeTopic(
  topic: string,
  onMessage: (msg: ChatMessage) => void,
  onStatusChange?: (connected: boolean) => void,
  onTyping?: (typing: TypingEventPayload) => void
): RealtimeSubscription {
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    DEFAULT_PUBLISHABLE_KEY;

  if (!publishableKey || typeof window === "undefined") {
    onStatusChange?.(false);
    return { unsubscribe: () => {}, sendTyping: () => {} };
  }

  let closed = false;
  let joined = false;
  let ws: WebSocket | null = null;
  let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let refCounter = 1;

  const connect = () => {
    if (closed) return;
    joined = false;

    const wsUrl = `wss://${DEFAULT_SUPABASE_HOST}/realtime/v1/websocket?apikey=${encodeURIComponent(
      publishableKey
    )}&vsn=1.0.0`;

    try {
      ws = new WebSocket(wsUrl);
    } catch {
      onStatusChange?.(false);
      return;
    }

    ws.onopen = () => {
      if (closed || !ws) return;
      const joinRef = String(refCounter++);
      ws.send(
        JSON.stringify({
          topic,
          event: "phx_join",
          payload: {
            config: {
              broadcast: { self: false },
            },
          },
          ref: joinRef,
        })
      );

      heartbeatTimer = setInterval(() => {
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(
            JSON.stringify({
              topic: "phoenix",
              event: "heartbeat",
              payload: {},
              ref: String(refCounter++),
            })
          );
        }
      }, 25000);
    };

    ws.onmessage = (event) => {
      try {
        const packet = JSON.parse(String(event.data)) as {
          event?: string;
          topic?: string;
          payload?: {
            status?: string;
            event?: string;
            payload?: ChatMessage | TypingEventPayload;
          };
        };

        if (
          packet.event === "phx_reply" &&
          packet.topic === topic &&
          packet.payload?.status === "ok"
        ) {
          joined = true;
          onStatusChange?.(true);
          return;
        }

        if (packet.event === "broadcast") {
          if (packet.payload?.event === "new_message" && packet.payload.payload) {
            onMessage(packet.payload.payload as ChatMessage);
          } else if (
            packet.payload?.event === "typing" &&
            packet.payload.payload
          ) {
            onTyping?.(packet.payload.payload as TypingEventPayload);
          }
        }
      } catch {
        // Ignore malformed frames
      }
    };

    ws.onerror = () => {
      joined = false;
      onStatusChange?.(false);
    };

    ws.onclose = () => {
      joined = false;
      onStatusChange?.(false);
      if (heartbeatTimer) {
        clearInterval(heartbeatTimer);
        heartbeatTimer = null;
      }
      if (!closed) {
        reconnectTimer = setTimeout(connect, 3500);
      }
    };
  };

  connect();

  const sendTyping = (payload: TypingEventPayload) => {
    if (!ws || ws.readyState !== WebSocket.OPEN || !joined) return;
    try {
      ws.send(
        JSON.stringify({
          topic,
          event: "broadcast",
          payload: {
            type: "broadcast",
            event: "typing",
            payload,
          },
          ref: String(refCounter++),
        })
      );
    } catch {
      // Ignore send errors
    }
  };

  const unsubscribe = () => {
    closed = true;
    joined = false;
    if (heartbeatTimer) clearInterval(heartbeatTimer);
    if (reconnectTimer) clearTimeout(reconnectTimer);
    if (ws) {
      try {
        ws.close();
      } catch {
        // Ignore close errors
      }
    }
  };

  return { unsubscribe, sendTyping };
}
