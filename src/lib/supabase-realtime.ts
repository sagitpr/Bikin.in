"use client";

import type { ChatMessage } from "@/lib/chat-store";

const DEFAULT_SUPABASE_HOST = "bsbfbfebhhneauzlteyo.supabase.co";

export function subscribeRealtimeTopic(
  topic: string,
  onMessage: (msg: ChatMessage) => void,
  onStatusChange?: (connected: boolean) => void
): () => void {
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";

  if (!publishableKey || typeof window === "undefined") {
    onStatusChange?.(false);
    return () => {};
  }

  let closed = false;
  let ws: WebSocket | null = null;
  let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let refCounter = 1;

  const connect = () => {
    if (closed) return;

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
      onStatusChange?.(true);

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
          payload?: {
            event?: string;
            payload?: ChatMessage;
          };
        };

        if (
          packet.event === "broadcast" &&
          packet.payload?.event === "new_message" &&
          packet.payload.payload
        ) {
          onMessage(packet.payload.payload);
        }
      } catch {
        // Ignore malformed frames
      }
    };

    ws.onerror = () => {
      onStatusChange?.(false);
    };

    ws.onclose = () => {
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

  return () => {
    closed = true;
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
}
