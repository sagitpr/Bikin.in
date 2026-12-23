"use client";

import { useState, type FormEvent } from "react";

export function AdminProgressNotifier() {
  const [clientEmail, setClientEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (sending) return;

    setSending(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/admin/notify-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientEmail,
          subject,
          message,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
      };

      if (!response.ok || !data.ok) {
        setFeedback({
          type: "error",
          text: data.message ?? "Gagal mengirim email.",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: data.message ?? "Email berhasil dikirim ke pelanggan.",
      });
      setMessage("");
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan jaringan saat mengirim email.",
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2
          className="text-xl font-bold tracking-tight sm:text-2xl"
          style={{ color: "var(--text-primary)" }}
        >
          Kirim Email Pribadi ke Pelanggan
        </h2>
        <p
          className="mt-1 text-xs sm:text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          Tulis pesan bebas sesuai gaya bahasa Anda sendiri (Reply-To:
          bikinin.agency@gmail.com).
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="glass-card rounded-2xl p-5 sm:p-7 theme-transition"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="notify-client-email"
              className="block text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-secondary)" }}
            >
              Email Pelanggan
            </label>
            <input
              id="notify-client-email"
              type="email"
              required
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              placeholder="pelanggan@gmail.com"
              className="mt-2 w-full rounded-xl px-4 py-2.5 text-sm outline-none"
              style={{
                backgroundColor: "var(--surface-glass)",
                border: "1px solid var(--surface-border)",
                color: "var(--text-primary)",
              }}
            />
          </div>

          <div>
            <label
              htmlFor="notify-subject"
              className="block text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-secondary)" }}
            >
              Subjek Email
            </label>
            <input
              id="notify-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Tulis subjek email Anda..."
              className="mt-2 w-full rounded-xl px-4 py-2.5 text-sm outline-none"
              style={{
                backgroundColor: "var(--surface-glass)",
                border: "1px solid var(--surface-border)",
                color: "var(--text-primary)",
              }}
            />
          </div>
        </div>

        <div className="mt-4">
          <label
            htmlFor="notify-message"
            className="block text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-secondary)" }}
          >
            Pesan Anda
          </label>
          <textarea
            id="notify-message"
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tulis pesan langsung untuk pelanggan sesuai bahasa Anda sendiri..."
            className="mt-2 w-full rounded-xl px-4 py-2.5 text-sm outline-none"
            style={{
              backgroundColor: "var(--surface-glass)",
              border: "1px solid var(--surface-border)",
              color: "var(--text-primary)",
            }}
          />
        </div>

        {feedback && (
          <p
            className="mt-4 text-sm font-medium"
            style={{
              color:
                feedback.type === "error" ? "#fb7185" : "var(--text-primary)",
            }}
          >
            {feedback.text}
          </p>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={sending}
            className="btn-press inline-flex cursor-pointer items-center justify-center rounded-xl px-6 py-2.5 text-sm font-semibold shadow-sm disabled:opacity-50"
            style={{
              backgroundColor: "var(--cta-bg)",
              color: "var(--cta-text)",
            }}
          >
            {sending ? "Mengirim..." : "Kirim Email"}
          </button>
        </div>
      </form>
    </div>
  );
}
