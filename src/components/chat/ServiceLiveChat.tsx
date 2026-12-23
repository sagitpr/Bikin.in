"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import FoldSend from "@/components/ui/FoldSend";
import { useTheme } from "@/components/providers/ThemeProvider";
import type { ChatMessage } from "@/lib/chat-store";
import { subscribeRealtimeTopic } from "@/lib/supabase-realtime";

interface ServiceLiveChatProps {
  serviceTitle?: string;
  serviceSlug?: string;
}

const ROOM_STORAGE_KEY = "bikin_chat_room_id";
const NAME_STORAGE_KEY = "bikin_chat_sender_name";

function getOrCreateRoomId(): string {
  try {
    const existing = localStorage.getItem(ROOM_STORAGE_KEY);
    if (existing && existing.length >= 8) return existing;
    const created = `room-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 8)}`;
    localStorage.setItem(ROOM_STORAGE_KEY, created);
    return created;
  } catch {
    return `room-${Date.now().toString(36)}`;
  }
}

export function ServiceLiveChat({
  serviceTitle,
  serviceSlug,
}: ServiceLiveChatProps) {
  const { theme } = useTheme();
  const isWhite = theme === "white";
  const prefersReduced = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [roomId, setRoomId] = useState<string>("");
  const [senderName, setSenderName] = useState<string>("");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [wsConnected, setWsConnected] = useState(false);
  const listEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = getOrCreateRoomId();
    setRoomId(id);
    try {
      const savedName = localStorage.getItem(NAME_STORAGE_KEY);
      if (savedName) setSenderName(savedName);
    } catch {
      // Ignore storage error
    }
  }, []);

  useEffect(() => {
    if (!roomId) return;

    let cancelled = false;
    const fetchMessages = async () => {
      try {
        const res = await fetch(
          `/api/chat?roomId=${encodeURIComponent(roomId)}`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const data = (await res.json()) as {
          ok?: boolean;
          messages?: ChatMessage[];
        };
        if (!cancelled && data.ok && Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      } catch {
        // Ignore transient fetch errors
      }
    };

    void fetchMessages();

    const unsubscribe = subscribeRealtimeTopic(
      `realtime:chat-room-${roomId}`,
      (incoming) => {
        setMessages((prev) =>
          prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
        );
      },
      setWsConnected
    );

    const fallbackPoll = setInterval(() => {
      if (open && !wsConnected) {
        void fetchMessages();
      }
    }, 5000);

    return () => {
      cancelled = true;
      unsubscribe();
      clearInterval(fallbackPoll);
    };
  }, [roomId, open, wsConnected]);

  useEffect(() => {
    if (open) {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  const handleSend = async () => {
    const text = draft.trim();
    if (!text || !roomId) {
      throw new Error("Tulis pesan terlebih dahulu.");
    }

    const cleanName = senderName.trim() || "Pengunjung";
    try {
      localStorage.setItem(NAME_STORAGE_KEY, cleanName);
    } catch {
      // Ignore storage errors
    }

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomId,
        senderName: cleanName,
        serviceSlug,
        message: text,
      }),
    });

    if (!res.ok) {
      throw new Error("Gagal mengirim pesan.");
    }

    const data = (await res.json()) as { ok?: boolean; message?: ChatMessage };
    if (data.ok && data.message) {
      setMessages((prev) =>
        prev.some((m) => m.id === data.message!.id)
          ? prev
          : [...prev, data.message!]
      );
      setDraft("");
    }
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.div
            key="live-chat-box"
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 20, scale: 0.94 }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.94 }
            }
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="glass-card mb-3 flex w-[calc(100vw-2rem)] max-w-[370px] flex-col overflow-hidden rounded-2xl shadow-2xl theme-transition"
            style={{
              backgroundColor: isWhite
                ? "rgba(255, 255, 255, 0.96)"
                : "rgba(7, 58, 132, 0.94)",
            }}
          >
            <div
              className="flex items-center justify-between px-4 py-3.5"
              style={{ borderBottom: "1px solid var(--surface-border)" }}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: wsConnected ? "#34d399" : "#fbbf24",
                    }}
                  />
                  <p
                    className="text-sm font-bold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Live Chat Layanan
                  </p>
                </div>
                <p
                  className="mt-0.5 text-[11px]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {serviceTitle
                    ? `Konsultasi: ${serviceTitle}`
                    : "Terhubung langsung dengan tim bikin.in"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup live chat"
                className="btn-press inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: "var(--surface-glass)",
                  color: "var(--text-primary)",
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            <div className="flex max-h-[300px] min-h-[220px] flex-col gap-2.5 overflow-y-auto px-4 py-3">
              {messages.length === 0 ? (
                <p
                  className="my-auto text-center text-xs leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Halo! Tanyakan kebutuhan tugas atau proyek Anda di sini—admin
                  akan membalas secara real-time.
                </p>
              ) : (
                messages.map((msg) => {
                  const isClient = msg.sender === "client";
                  return (
                    <motion.div
                      key={msg.id}
                      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22 }}
                      className={`flex flex-col ${
                        isClient ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className="max-w-[82%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed sm:text-[13px]"
                        style={
                          isClient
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
                    </motion.div>
                  );
                })
              )}
              <div ref={listEndRef} />
            </div>

            <div
              className="space-y-2.5 p-3.5"
              style={{ borderTop: "1px solid var(--surface-border)" }}
            >
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Nama Anda (opsional)"
                className="w-full rounded-xl px-3 py-1.5 text-xs outline-none"
                style={{
                  backgroundColor: "var(--surface-glass)",
                  border: "1px solid var(--surface-border)",
                  color: "var(--text-primary)",
                }}
              />
              <div className="flex items-end gap-2">
                <textarea
                  rows={2}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Tulis pesan..."
                  className="w-full resize-none rounded-xl px-3 py-2 text-xs outline-none"
                  style={{
                    backgroundColor: "var(--surface-glass)",
                    border: "1px solid var(--surface-border)",
                    color: "var(--text-primary)",
                  }}
                />
                <div className="shrink-0">
                  <FoldSend
                    onSend={handleSend}
                    label="Kirim"
                    pendingLabel="Kirim"
                    successLabel="Terkirim"
                    retryLabel="Ulangi"
                    background={isWhite ? "#0f172a" : "#ffffff"}
                    color={isWhite ? "#ffffff" : "#0a56b8"}
                    successColor={isWhite ? "#8cd8b6" : "#07784e"}
                    errorColor="#e11d48"
                    width={96}
                    height={40}
                    radius={12}
                    resetDelay={1100}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        whileHover={prefersReduced ? undefined : { scale: 1.06 }}
        whileTap={prefersReduced ? undefined : { scale: 0.94 }}
        transition={{ type: "spring", stiffness: 360, damping: 22 }}
        aria-label={open ? "Tutup live chat" : "Buka live chat"}
        className="btn-press flex h-14 cursor-pointer items-center gap-2.5 rounded-full px-5 shadow-xl"
        style={{
          backgroundColor: "var(--cta-bg)",
          color: "var(--cta-text)",
        }}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
        </svg>
        <span className="text-xs font-bold sm:text-sm">
          {open ? "Tutup Chat" : "Live Chat"}
        </span>
      </motion.button>
    </div>
  );
}
