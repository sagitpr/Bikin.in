"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import FoldSend from "@/components/ui/FoldSend";
import { useTheme } from "@/components/providers/ThemeProvider";
import type { ChatMessage, ChatRoomSummary } from "@/lib/chat-store";
import {
  subscribeRealtimeTopic,
  type TypingEventPayload,
} from "@/lib/supabase-realtime";

export function AdminLiveChat() {
  const { theme } = useTheme();
  const isWhite = theme === "white";

  const [rooms, setRooms] = useState<ChatRoomSummary[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>("");
  const [reply, setReply] = useState("");
  const [wsConnected, setWsConnected] = useState(false);
  const [typingRooms, setTypingRooms] = useState<Record<string, boolean>>({});
  const roomSenderRef = useRef<(payload: TypingEventPayload) => void>(() => {});
  const lastTypingSentRef = useRef(0);

  const loadRooms = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/chat", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        rooms?: ChatRoomSummary[];
      };
      if (data.ok && Array.isArray(data.rooms)) {
        setRooms(data.rooms);
        setSelectedRoomId((prev) => prev || data.rooms![0]?.roomId || "");
        const nextTyping: Record<string, boolean> = {};
        for (const r of data.rooms) {
          if (r.clientTyping) nextTyping[r.roomId] = true;
        }
        setTypingRooms((prev) => ({ ...prev, ...nextTyping }));
      }
    } catch {
      // Ignore transient errors
    }
  }, []);

  useEffect(() => {
    void loadRooms();

    const sub = subscribeRealtimeTopic(
      "realtime:chat-admin-feed",
      (incoming: ChatMessage) => {
        if (incoming.sender === "client") {
          setTypingRooms((prev) => ({ ...prev, [incoming.roomId]: false }));
        }
        setRooms((prev) => {
          const existing = prev.find((r) => r.roomId === incoming.roomId);
          if (!existing) {
            return [
              {
                roomId: incoming.roomId,
                clientName: incoming.senderName,
                serviceSlug: incoming.serviceSlug,
                lastMessage: incoming.message,
                lastAt: incoming.createdAt,
                messages: [incoming],
              },
              ...prev,
            ];
          }
          const alreadyHas = existing.messages.some((m) => m.id === incoming.id);
          if (alreadyHas) return prev;
          const updated: ChatRoomSummary = {
            ...existing,
            lastMessage: incoming.message,
            lastAt: incoming.createdAt,
            messages: [...existing.messages, incoming],
          };
          return [updated, ...prev.filter((r) => r.roomId !== incoming.roomId)];
        });
      },
      setWsConnected
    );

    const poll = setInterval(() => {
      void loadRooms();
    }, 2500);

    return () => {
      sub.unsubscribe();
      clearInterval(poll);
    };
  }, [loadRooms]);

  useEffect(() => {
    if (!selectedRoomId) return;
    const roomSub = subscribeRealtimeTopic(
      `realtime:chat-room-${selectedRoomId}`,
      () => {},
      undefined,
      (typing) => {
        if (typing.sender === "client" && typing.roomId === selectedRoomId) {
          setTypingRooms((prev) => ({
            ...prev,
            [selectedRoomId]: typing.isTyping,
          }));
        }
      }
    );
    roomSenderRef.current = roomSub.sendTyping;
    return () => {
      roomSub.unsubscribe();
      roomSenderRef.current = () => {};
    };
  }, [selectedRoomId]);

  const activeRoom = rooms.find((r) => r.roomId === selectedRoomId) ?? null;

  const handleReply = async () => {
    const text = reply.trim();
    if (!activeRoom || !text) {
      throw new Error("Pilih percakapan dan tulis balasan.");
    }

    const res = await fetch("/api/admin/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomId: activeRoom.roomId,
        message: text,
      }),
    });

    if (!res.ok) {
      throw new Error("Gagal mengirim balasan.");
    }

    const data = (await res.json()) as { ok?: boolean; message?: ChatMessage };
    if (data.ok && data.message) {
      const saved = data.message;
      setRooms((prev) =>
        prev.map((r) =>
          r.roomId === activeRoom.roomId
            ? {
                ...r,
                lastMessage: saved.message,
                lastAt: saved.createdAt,
                messages: r.messages.some((m) => m.id === saved.id)
                  ? r.messages
                  : [...r.messages, saved],
              }
            : r
        )
      );
      setReply("");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            className="text-xl font-bold tracking-tight sm:text-2xl"
            style={{ color: "var(--text-primary)" }}
          >
            Live Chat Pelanggan
          </h2>
          <p
            className="mt-1 text-xs sm:text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            Balas pesan real-time dari pengunjung halaman layanan.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadRooms()}
            className="btn-press cursor-pointer rounded-full px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: "var(--surface-glass)",
              border: "1px solid var(--surface-border)",
              color: "var(--text-primary)",
            }}
          >
            Refresh
          </button>
          <span
            className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: "var(--surface-glass)",
              border: "1px solid var(--surface-border)",
              color: "var(--text-primary)",
            }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: wsConnected ? "#34d399" : "#fbbf24" }}
            />
            {wsConnected ? "WebSocket Live" : "Sinkronisasi Aktif"}
          </span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="glass-card rounded-2xl p-3 lg:col-span-4">
          <p
            className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-secondary)" }}
          >
            Percakapan ({rooms.length})
          </p>
          {rooms.length === 0 ? (
            <p
              className="px-2 py-6 text-center text-xs"
              style={{ color: "var(--text-secondary)" }}
            >
              Belum ada pesan masuk dari live chat.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-[340px] overflow-y-auto">
              {rooms.map((room) => {
                const selected = room.roomId === selectedRoomId;
                return (
                  <button
                    key={room.roomId}
                    type="button"
                    onClick={() => setSelectedRoomId(room.roomId)}
                    className="w-full cursor-pointer rounded-xl p-3 text-left transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: selected
                        ? "var(--cta-bg)"
                        : "var(--surface-glass)",
                      color: selected
                        ? "var(--cta-text)"
                        : "var(--text-primary)",
                    }}
                  >
                    <p className="text-xs font-bold">{room.clientName}</p>
                    <p className="mt-0.5 truncate text-[11px] opacity-80">
                      {room.lastMessage}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="glass-card flex flex-col justify-between rounded-2xl p-4 lg:col-span-8 min-h-[360px]">
          {activeRoom ? (
            <>
              <div
                className="flex items-center justify-between pb-3"
                style={{ borderBottom: "1px solid var(--surface-border)" }}
              >
                <div>
                  <p
                    className="text-sm font-bold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {activeRoom.clientName}
                  </p>
                  {activeRoom.serviceSlug && (
                    <p
                      className="text-[11px]"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      Halaman: /layanan/{activeRoom.serviceSlug}
                    </p>
                  )}
                </div>
              </div>

              <div className="my-3 flex max-h-[260px] flex-1 flex-col gap-2 overflow-y-auto pr-1">
                {activeRoom.messages.map((msg) => {
                  const isAdmin = msg.sender === "admin";
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isAdmin ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className="max-w-[80%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed"
                        style={
                          isAdmin
                            ? {
                                backgroundColor: "var(--cta-bg)",
                                color: "var(--cta-text)",
                              }
                            : {
                                backgroundColor: "var(--surface-glass)",
                                border: "1px solid var(--surface-border)",
                                color: "var(--text-primary)",
                              }
                        }
                      >
                        <p className="whitespace-pre-line">{msg.message}</p>
                      </div>
                    </div>
                  );
                })}
                <AnimatePresence>
                  {typingRooms[activeRoom.roomId] && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex justify-start"
                    >
                      <div
                        className="flex items-center gap-1 rounded-2xl px-3.5 py-2.5"
                        style={{
                          backgroundColor: "var(--surface-glass)",
                          border: "1px solid var(--surface-border)",
                        }}
                      >
                        {[0, 1, 2].map((dot) => (
                          <motion.span
                            key={dot}
                            className="inline-block h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: "var(--text-primary)" }}
                            animate={{ y: [0, -3, 0], opacity: [0.4, 1, 0.4] }}
                            transition={{
                              duration: 0.9,
                              repeat: Infinity,
                              delay: dot * 0.16,
                            }}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div
                className="flex items-end gap-2 pt-3"
                style={{ borderTop: "1px solid var(--surface-border)" }}
              >
                <textarea
                  rows={2}
                  value={reply}
                  onChange={(e) => {
                    const val = e.target.value;
                    setReply(val);
                    const now = Date.now();
                    if (val.trim().length > 0 && now - lastTypingSentRef.current > 1200) {
                      lastTypingSentRef.current = now;
                      roomSenderRef.current({
                        roomId: activeRoom.roomId,
                        sender: "admin",
                        isTyping: true,
                      });
                      void fetch("/api/admin/chat", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          roomId: activeRoom.roomId,
                          isTyping: true,
                        }),
                      }).catch(() => {});
                    }
                  }}
                  placeholder="Tulis balasan untuk pelanggan..."
                  className="w-full resize-none rounded-xl px-3 py-2 text-xs sm:text-sm outline-none"
                  style={{
                    backgroundColor: "var(--surface-glass)",
                    border: "1px solid var(--surface-border)",
                    color: "var(--text-primary)",
                  }}
                />
                <div className="shrink-0">
                  <FoldSend
                    onSend={handleReply}
                    label="Kirim"
                    pendingLabel="Kirim"
                    successLabel="Terkirim"
                    retryLabel="Ulangi"
                    background={isWhite ? "#0f172a" : "#ffffff"}
                    color={isWhite ? "#ffffff" : "#0a56b8"}
                    successColor={isWhite ? "#8cd8b6" : "#07784e"}
                    errorColor="#e11d48"
                    width={104}
                    height={42}
                    radius={12}
                    resetDelay={1100}
                  />
                </div>
              </div>
            </>
          ) : (
            <p
              className="my-auto text-center text-xs sm:text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              Pilih percakapan di sebelah kiri untuk membalas chat pelanggan.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
