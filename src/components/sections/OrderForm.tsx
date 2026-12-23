"use client";

import { useState } from "react";
import FoldSend from "@/components/ui/FoldSend";
import { useTheme } from "@/components/providers/ThemeProvider";

export function OrderForm() {
  const { theme } = useTheme();
  const isWhite = theme === "white";

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [deadline, setDeadline] = useState("");
  const [brief, setBrief] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSend = async () => {
    setFeedback(null);
    const response = await fetch("/api/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, contact, deadline, brief }),
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;
      throw new Error(data?.message ?? "Gagal mengirim brief.");
    }
  };

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      aria-labelledby="order-form-heading"
      className="glass-card rounded-2xl p-6 sm:p-8 theme-transition shadow-lg"
    >
      <div className="mb-6 pb-4" style={{ borderBottom: "1px solid var(--surface-border)" }}>
        <h2
          id="order-form-heading"
          className="text-lg font-bold tracking-tight sm:text-xl"
          style={{ color: "var(--text-primary)" }}
        >
          Formulir Brief &amp; Estimasi
        </h2>
        <p
          className="mt-1 text-xs sm:text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          Ceritakan kebutuhan Anda secara singkat—tim Project Manager kami akan merespons dengan estimasi biaya &amp; timeline.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="order-name"
            className="block text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-secondary)" }}
          >
            Nama Lengkap
          </label>
          <input
            id="order-name"
            type="text"
            required
            aria-required="true"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama Anda atau perusahaan"
            className="mt-2 w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-shadow focus:ring-2 focus:ring-current/25"
            style={{
              backgroundColor: "var(--surface-glass)",
              border: "1px solid var(--surface-border)",
              color: "var(--text-primary)",
            }}
          />
        </div>

        <div>
          <label
            htmlFor="order-contact"
            className="block text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-secondary)" }}
          >
            Email / No. WhatsApp
          </label>
          <input
            id="order-contact"
            type="text"
            required
            aria-required="true"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="email@domain.com / 08xxx"
            className="mt-2 w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-shadow focus:ring-2 focus:ring-current/25"
            style={{
              backgroundColor: "var(--surface-glass)",
              border: "1px solid var(--surface-border)",
              color: "var(--text-primary)",
            }}
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="order-deadline"
            className="block text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-secondary)" }}
          >
            Target Deadline (Opsional)
          </label>
          <input
            id="order-deadline"
            type="text"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            placeholder="Contoh: 3 hari / 30 Desember"
            className="mt-2 w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-shadow focus:ring-2 focus:ring-current/25"
            style={{
              backgroundColor: "var(--surface-glass)",
              border: "1px solid var(--surface-border)",
              color: "var(--text-primary)",
            }}
          />
        </div>
      </div>

      <div className="mt-5">
        <label
          htmlFor="order-brief"
          className="block text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--text-secondary)" }}
        >
          Detail Brief / Kebutuhan
        </label>
        <textarea
          id="order-brief"
          rows={5}
          required
          aria-required="true"
          value={brief}
          onChange={(e) => setBrief(e.target.value)}
          placeholder="Jelaskan ruang lingkup tugas, fitur aplikasi, atau topik konsultasi..."
          className="mt-2 w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-shadow focus:ring-2 focus:ring-current/25"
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
          style={{ color: "var(--text-primary)" }}
        >
          {feedback}
        </p>
      )}

      <div className="mt-6 flex items-center justify-end">
        <FoldSend
          onSend={handleSend}
          onSuccess={() => {
            setFeedback("Brief berhasil dikirim. Tim bikin.in akan segera menghubungi Anda.");
            setName("");
            setContact("");
            setDeadline("");
            setBrief("");
          }}
          onError={(err) => {
            setFeedback(
              err instanceof Error
                ? err.message
                : "Pastikan nama, kontak, dan brief sudah diisi."
            );
          }}
          label="Kirim Brief"
          pendingLabel="Mengirim"
          successLabel="Terkirim"
          retryLabel="Coba Lagi"
          background={isWhite ? "#0f172a" : "#ffffff"}
          color={isWhite ? "#ffffff" : "#0a56b8"}
          successColor={isWhite ? "#8cd8b6" : "#07784e"}
          errorColor="#e11d48"
          width={180}
          height={48}
          radius={12}
        />
      </div>
    </form>
  );
}
