"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import FoldSend from "@/components/ui/FoldSend";
import { useTheme } from "@/components/providers/ThemeProvider";
import type { ChatMessage } from "@/lib/chat-store";
import {
  subscribeRealtimeTopic,
  type TypingEventPayload,
} from "@/lib/supabase-realtime";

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

function TypingDots() {
  return (
    <div className="flex items-center gap-1 py-0.5">
      {[0, 1, 2].map((dot) => (
        <motion.span
          key={dot}
          className="inline-block h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: "var(--text-primary)" }}
          animate={{ y: [0, -4, 0], opacity: [0.35, 1, 0.35] }}
          transition={{
            duration: 0.85,
            repeat: Infinity,
            delay: dot * 0.16,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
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
  const [adminTyping, setAdminTyping] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const listEndRef = useRef<HTMLDivElement>(null);
  const sendTypingRef = useRef<(payload: TypingEventPayload) => void>(() => {});
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTypingSentRef = useRef(0);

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
          adminTyping?: boolean;
        };
        if (!cancelled && data.ok) {
          if (Array.isArray(data.messages)) {
            setMessages(data.messages);
          }
          if (typeof data.adminTyping === "boolean") {
            setAdminTyping(data.adminTyping);
          }
        }
      } catch {
        // Ignore transient fetch errors
      }
    };

    void fetchMessages();

    const sub = subscribeRealtimeTopic(
      `realtime:chat-room-${roomId}`,
      (incoming) => {
        if (incoming.sender === "admin") {
          setAdminTyping(false);
        }
        setMessages((prev) =>
          prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
        );
      },
      undefined,
      (typing) => {
        if (typing.sender === "admin" && typing.roomId === roomId) {
          setAdminTyping(typing.isTyping);
          if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
          if (typing.isTyping) {
            typingTimeoutRef.current = setTimeout(
              () => setAdminTyping(false),
              3500
            );
          }
        }
      }
    );
    sendTypingRef.current = sub.sendTyping;

    const syncPoll = setInterval(() => {
      if (open) {
        void fetchMessages();
      }
    }, 2500);

    return () => {
      cancelled = true;
      sub.unsubscribe();
      sendTypingRef.current = () => {};
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      clearInterval(syncPoll);
    };
  }, [roomId, open]);

  useEffect(() => {
    if (open) {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, adminTyping, open]);

  const handleDraftChange = (value: string) => {
    setDraft(value);
    setFormError(null);
    const now = Date.now();
    if (roomId && value.trim().length > 0 && now - lastTypingSentRef.current > 1200) {
      lastTypingSentRef.current = now;
      sendTypingRef.current({ roomId, sender: "client", isTyping: true });
      void fetch("/api/chat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId, isTyping: true }),
      }).catch(() => {});
    }
  };

  const handleSend = async () => {
    setFormError(null);
    const cleanName = senderName.trim();
    if (cleanName.length < 2) {
      const msg = "Masukkan nama lengkap Anda terlebih dahulu.";
      setFormError(msg);
      throw new Error(msg);
    }

    const text = draft.trim();
    if (!text || !roomId) {
      const msg = "Tulis pesan terlebih dahulu.";
      setFormError(msg);
      throw new Error(msg);
    }

    try {
      localStorage.setItem(NAME_STORAGE_KEY, cleanName);
    } catch {
      // Ignore storage errors
    }

    sendTypingRef.current({ roomId, sender: "client", isTyping: false });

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
      const errData = (await res.json().catch(() => null)) as {
        message?: string;
      } | null;
      const msg = errData?.message ?? "Gagal mengirim pesan.";
      setFormError(msg);
      throw new Error(msg);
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
                : { opacity: 0, scale: 0.35, y: 16 }
            }
            animate={
              prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.35, y: 16 }
            }
            transition={{ type: "spring", stiffness: 340, damping: 27 }}
            style={{
              transformOrigin: "bottom right",
              backgroundColor: isWhite
                ? "rgba(255, 255, 255, 0.96)"
                : "rgba(7, 58, 132, 0.94)",
            }}
            className="glass-card absolute right-0 bottom-[4.25rem] flex w-[calc(100vw-2rem)] max-w-[370px] flex-col overflow-hidden rounded-2xl shadow-2xl theme-transition"
          >
            <div
              className="flex items-center justify-between px-4 py-3.5"
              style={{ borderBottom: "1px solid var(--surface-border)" }}
            >
              <div>
                <p
                  className="text-sm font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Service bikin.in
                </p>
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
              {messages.length === 0 && !adminTyping ? (
                <p
                  className="my-auto text-center text-xs leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Halo! Masukkan nama Anda dan tanyakan kebutuhan tugas atau
                  proyek Anda di sini.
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
                        {!isClient && (
                          <p
                            className="mb-1 text-[10px] font-bold uppercase tracking-wider opacity-75"
                            style={{ color: "var(--accent-trace)" }}
                          >
                            Service bikin.in
                          </p>
                        )}
                        <p className="whitespace-pre-line">{msg.message}</p>
                      </div>
                    </motion.div>
                  );
                })
              )}

              <AnimatePresence>
                {adminTyping && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.92 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-start"
                  >
                    <div
                      className="rounded-2xl px-3.5 py-2"
                      style={{
                        backgroundColor: "var(--surface-glass)",
                        border: "1px solid var(--surface-border)",
                      }}
                    >
                      <TypingDots />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div ref={listEndRef} />
            </div>

            <div
              className="space-y-2.5 p-3.5"
              style={{ borderTop: "1px solid var(--surface-border)" }}
            >
              <input
                type="text"
                required
                value={senderName}
                onChange={(e) => {
                  setSenderName(e.target.value);
                  setFormError(null);
                }}
                placeholder="Nama Lengkap Anda (wajib)"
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
                  onChange={(e) => handleDraftChange(e.target.value)}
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
              {formError && (
                <p className="text-[11px] font-medium text-rose-300">
                  {formError}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tombol diam di pojok kanan bawah, hanya ikon berputar/roll halus */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Tutup live chat" : "Buka live chat"}
        className="btn-press flex h-14 w-14 cursor-pointer items-center justify-center rounded-full shadow-xl"
        style={{
          backgroundColor: "var(--cta-bg)",
          color: "var(--cta-text)",
        }}
      >
        <motion.span
          animate={{ rotate: open ? 90 : 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 22 }}
          className="flex items-center justify-center"
        >
          {open ? (
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          ) : (
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
            </svg>
          )}
        </motion.span>
      </button>
    </div>
  );
}
