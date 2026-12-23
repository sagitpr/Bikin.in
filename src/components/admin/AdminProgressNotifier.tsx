"use client";

import { useState, type FormEvent } from "react";

const STATUS_OPTIONS = [
  "Scoping & Estimasi",
  "Sedang Dikerjakan",
  "Menunggu Review Klien",
  "Tahap Revisi",
  "Selesai & Siap Serah Terima",
];

export function AdminProgressNotifier() {
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [statusLabel, setStatusLabel] = useState(STATUS_OPTIONS[1]);
  const [progressNote, setProgressNote] = useState("");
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
          clientName,
          clientEmail,
          projectTitle,
          statusLabel,
          progressNote,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
      };

      if (!response.ok || !data.ok) {
        setFeedback({
          type: "error",
          text: data.message ?? "Gagal mengirim notifikasi progres.",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: data.message ?? "Email progres berhasil dikirim ke klien.",
      });
      setProgressNote("");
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
    <div>
      <div className="mb-6">
        <span
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: "var(--accent-trace)" }}
        >
          Notifikasi Klien
        </span>
        <h2
          className="mt-2 text-2xl font-bold tracking-tight"
          style={{ color: "var(--text-primary)" }}
        >
          Kirim Update Progres via Email
        </h2>
        <p
          className="mt-1.5 max-w-2xl text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          Informasikan perkembangan pengerjaan tugas atau proyek langsung ke
          email klien (Reply-To: bikinin.agency@gmail.com).
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="glass-card rounded-2xl p-6 sm:p-8 theme-transition"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="notify-client-name"
              className="block text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-secondary)" }}
            >
              Nama Klien
            </label>
            <input
              id="notify-client-name"
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Contoh: Budi Santoso"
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
              htmlFor="notify-client-email"
              className="block text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-secondary)" }}
            >
              Email Klien
            </label>
            <input
              id="notify-client-email"
              type="email"
              required
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              placeholder="klien@gmail.com"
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
              htmlFor="notify-project-title"
              className="block text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-secondary)" }}
            >
              Nama Proyek / Tugas
            </label>
            <input
              id="notify-project-title"
              type="text"
              required
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="Contoh: Sistem Monitoring IoT Kandang"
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
              htmlFor="notify-status"
              className="block text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-secondary)" }}
            >
              Status Progres
            </label>
            <select
              id="notify-status"
              value={statusLabel}
              onChange={(e) => setStatusLabel(e.target.value)}
              className="mt-2 w-full rounded-xl px-4 py-2.5 text-sm outline-none"
              style={{
                backgroundColor: "var(--bg-page)",
                border: "1px solid var(--surface-border)",
                color: "var(--text-primary)",
              }}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5">
          <label
            htmlFor="notify-note"
            className="block text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-secondary)" }}
          >
            Detail Progres yang Dikerjakan
          </label>
          <textarea
            id="notify-note"
            rows={4}
            required
            value={progressNote}
            onChange={(e) => setProgressNote(e.target.value)}
            placeholder="Jelaskan progres terbaru, link preview/staging, atau hal yang perlu dicek klien..."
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

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={sending}
            className="btn-press inline-flex cursor-pointer items-center justify-center rounded-xl px-6 py-2.5 text-sm font-semibold shadow-sm disabled:opacity-50"
            style={{
              backgroundColor: "var(--cta-bg)",
              color: "var(--cta-text)",
            }}
          >
            {sending ? "Mengirim Email..." : "Kirim Update ke Email Klien"}
          </button>
        </div>
      </form>
    </div>
  );
}
