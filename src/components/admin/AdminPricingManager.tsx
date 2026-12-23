"use client";

import { useState } from "react";
import type { PricingTier } from "@/types/service";
import SquishSwitch from "@/components/ui/SquishSwitch";

interface AdminPricingManagerProps {
  initialTiers: PricingTier[];
}

interface TierDraft {
  id: string;
  name: string;
  subtitle: string;
  priceLabel: string;
  originalPriceLabel: string;
  discountBadge: string;
  featuresText: string;
  highlighted: boolean;
}

function toDraft(tier: PricingTier): TierDraft {
  return {
    id: tier.id,
    name: tier.name,
    subtitle: tier.subtitle,
    priceLabel: tier.priceLabel,
    originalPriceLabel: tier.originalPriceLabel ?? "",
    discountBadge: tier.discountBadge ?? "",
    featuresText: tier.features.join("\n"),
    highlighted: Boolean(tier.highlighted),
  };
}

export function AdminPricingManager({
  initialTiers,
}: AdminPricingManagerProps) {
  const [drafts, setDrafts] = useState<TierDraft[]>(() =>
    initialTiers.map(toDraft)
  );
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function updateDraft(id: string, patch: Partial<TierDraft>) {
    setDrafts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  async function handleSave(draft: TierDraft) {
    setSavingId(draft.id);
    setFeedback(null);

    try {
      const features = draft.featuresText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const response = await fetch("/api/admin/pricing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: draft.id,
          name: draft.name,
          subtitle: draft.subtitle,
          priceLabel: draft.priceLabel,
          originalPriceLabel: draft.originalPriceLabel,
          discountBadge: draft.discountBadge,
          features,
          highlighted: draft.highlighted,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        tier?: PricingTier;
        message?: string;
      };

      if (!response.ok || !data.ok || !data.tier) {
        setFeedback({
          type: "error",
          text: data.message || "Gagal menyimpan perubahan paket.",
        });
        return;
      }

      updateDraft(draft.id, toDraft(data.tier));
      setFeedback({
        type: "success",
        text: `Perubahan "${data.tier.name}" tersimpan dan langsung tampil di Beranda & Harga.`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan jaringan saat menyimpan paket.",
      });
    } finally {
      setSavingId(null);
    }
  }

  async function handleAddTier() {
    setAdding(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/admin/pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Paket Baru",
          subtitle: "Deskripsi singkat paket",
          priceLabel: "Mulai Rp100.000",
          features: ["Pengerjaan sesuai brief", "Gratis revisi minor"],
          highlighted: false,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        tier?: PricingTier;
        message?: string;
      };

      if (!response.ok || !data.ok || !data.tier) {
        setFeedback({
          type: "error",
          text: data.message || "Gagal menambahkan paket baru.",
        });
        return;
      }

      setDrafts((prev) => [...prev, toDraft(data.tier!)]);
      setFeedback({
        type: "success",
        text: "Paket baru ditambahkan. Silakan ubah detailnya lalu klik Simpan Paket.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan saat menambahkan paket baru.",
      });
    } finally {
      setAdding(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setFeedback(null);

    try {
      const response = await fetch(
        `/api/admin/pricing?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
      };

      if (!response.ok || !data.ok) {
        setFeedback({
          type: "error",
          text: data.message || "Gagal menghapus paket.",
        });
        return;
      }

      setDrafts((prev) => prev.filter((item) => item.id !== id));
      setFeedback({
        type: "success",
        text: "Paket berhasil dihapus.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan saat menghapus paket.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  const inputStyle = {
    backgroundColor: "var(--surface-glass)",
    borderColor: "var(--surface-border)",
    color: "var(--text-primary)",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            className="text-2xl font-bold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            Kelola Pilihan Paket Layanan &amp; Diskon
          </h2>
          <p
            className="mt-1 text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            Edit harga, pasang harga coret, badge diskon/promo, atau fitur
            paket. Perubahan langsung tampil di Beranda dan halaman Harga.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddTier}
          disabled={adding}
          className="btn-press shrink-0 cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
          style={{
            backgroundColor: "var(--cta-bg)",
            color: "var(--cta-text)",
          }}
        >
          {adding ? "Menambah..." : "+ Tambah Paket"}
        </button>
      </div>

      {feedback ? (
        <p
          className="rounded-xl px-4 py-3 text-xs font-medium"
          style={{
            backgroundColor:
              feedback.type === "success"
                ? "rgba(34, 197, 94, 0.16)"
                : "rgba(239, 68, 68, 0.16)",
            color: "var(--text-primary)",
            border: "1px solid var(--surface-border)",
          }}
        >
          {feedback.text}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        {drafts.map((draft) => (
          <div
            key={draft.id}
            className="glass-card flex flex-col justify-between rounded-2xl p-5"
          >
            <div className="space-y-3.5">
              <div>
                <label
                  className="mb-1 block text-xs font-semibold"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Nama Paket
                </label>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) =>
                    updateDraft(draft.id, { name: e.target.value })
                  }
                  className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                  style={inputStyle}
                />
              </div>

              <div>
                <label
                  className="mb-1 block text-xs font-semibold"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Subjudul
                </label>
                <input
                  type="text"
                  value={draft.subtitle}
                  onChange={(e) =>
                    updateDraft(draft.id, { subtitle: e.target.value })
                  }
                  className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                  style={inputStyle}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    className="mb-1 block text-xs font-semibold"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Harga Tampil
                  </label>
                  <input
                    type="text"
                    value={draft.priceLabel}
                    onChange={(e) =>
                      updateDraft(draft.id, { priceLabel: e.target.value })
                    }
                    placeholder="Mulai Rp120.000"
                    className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label
                    className="mb-1 block text-xs font-semibold"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Badge Diskon
                  </label>
                  <input
                    type="text"
                    value={draft.discountBadge}
                    onChange={(e) =>
                      updateDraft(draft.id, { discountBadge: e.target.value })
                    }
                    placeholder="Hemat 20%"
                    className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label
                  className="mb-1 block text-xs font-semibold"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Harga Coret / Sebelum Diskon (Opsional)
                </label>
                <input
                  type="text"
                  value={draft.originalPriceLabel}
                  onChange={(e) =>
                    updateDraft(draft.id, {
                      originalPriceLabel: e.target.value,
                    })
                  }
                  placeholder="Kosongkan jika tidak ada diskon"
                  className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                  style={inputStyle}
                />
              </div>

              <div>
                <label
                  className="mb-1 block text-xs font-semibold"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Daftar Fitur (1 baris = 1 poin)
                </label>
                <textarea
                  rows={4}
                  value={draft.featuresText}
                  onChange={(e) =>
                    updateDraft(draft.id, { featuresText: e.target.value })
                  }
                  className="w-full rounded-xl border px-3 py-2 text-xs leading-relaxed outline-none"
                  style={inputStyle}
                />
              </div>

              <div className="pt-1">
                <SquishSwitch
                  checked={draft.highlighted}
                  onChange={(checked) =>
                    updateDraft(draft.id, { highlighted: checked })
                  }
                  label="Sorot Paket (Utama)"
                  width={54}
                  height={28}
                  radius={14}
                  trackColor="#1e293b"
                  trackOnColor="#38bdf8"
                  thumbColor="#94a3b8"
                  thumbOnColor="#0f172a"
                />
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => handleSave(draft)}
                disabled={savingId === draft.id}
                className="btn-press flex-1 cursor-pointer rounded-xl px-4 py-2.5 text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
                style={{
                  backgroundColor: "var(--cta-bg)",
                  color: "var(--cta-text)",
                }}
              >
                {savingId === draft.id ? "Menyimpan..." : "Simpan Paket"}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(draft.id)}
                disabled={deletingId === draft.id}
                className="btn-press cursor-pointer rounded-xl border px-3 py-2.5 text-xs font-semibold transition-opacity hover:opacity-80 disabled:opacity-50"
                style={{
                  borderColor: "var(--surface-border)",
                  color: "var(--text-primary)",
                }}
              >
                {deletingId === draft.id ? "..." : "Hapus"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
