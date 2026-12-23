"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import SquishSwitch from "@/components/ui/SquishSwitch";
import type { SiteSettings } from "@/lib/site-settings-store";

interface AdminSettingsManagerProps {
  initialSettings: SiteSettings;
}

export function AdminSettingsManager({
  initialSettings,
}: AdminSettingsManagerProps) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        settings?: SiteSettings;
        message?: string;
      };

      if (!response.ok || !data.ok || !data.settings) {
        setFeedback({
          type: "error",
          text: data.message || "Gagal menyimpan pengaturan beranda.",
        });
        return;
      }

      setSettings(data.settings);
      setFeedback({
        type: "success",
        text: "Pengaturan beranda berhasil disimpan dan langsung aktif di halaman utama.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan jaringan saat menyimpan pengaturan.",
      });
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = {
    backgroundColor: "var(--surface-glass)",
    borderColor: "var(--surface-border)",
    color: "var(--text-primary)",
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            className="text-2xl font-bold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            Pengaturan Halaman Utama &amp; Kontak
          </h2>
          <p
            className="mt-1 text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            Atur teks Hero, banner promo, visibilitas section di beranda, dan
            informasi kontak.
          </p>
        </div>
        <Link
          href="/"
          className="text-xs font-semibold underline-offset-4 hover:underline"
          style={{ color: "var(--accent-trace)" }}
        >
          Lihat Beranda →
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card space-y-4 rounded-2xl p-6 lg:col-span-7">
          <h3
            className="text-base font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Konten Hero &amp; Banner Promo
          </h3>

          <div>
            <label
              htmlFor="hero-title"
              className="mb-1.5 block text-xs font-semibold"
              style={{ color: "var(--text-secondary)" }}
            >
              Judul Utama Hero (gunakan Enter untuk baris baru)
            </label>
            <textarea
              id="hero-title"
              rows={2}
              required
              value={settings.heroTitle}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, heroTitle: e.target.value }))
              }
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
              style={inputStyle}
            />
          </div>

          <div>
            <label
              htmlFor="hero-subtitle"
              className="mb-1.5 block text-xs font-semibold"
              style={{ color: "var(--text-secondary)" }}
            >
              Subjudul / Deskripsi Hero
            </label>
            <textarea
              id="hero-subtitle"
              rows={3}
              required
              value={settings.heroSubtitle}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  heroSubtitle: e.target.value,
                }))
              }
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
              style={inputStyle}
            />
          </div>

          <div
            className="rounded-xl border p-4 space-y-3"
            style={{ borderColor: "var(--surface-border)" }}
          >
            <SquishSwitch
              checked={settings.promoBannerEnabled}
              onChange={(checked) =>
                setSettings((prev) => ({
                  ...prev,
                  promoBannerEnabled: checked,
                }))
              }
              label="Tampilkan Pill Pengumuman / Promo di Hero"
              width={52}
              height={28}
              radius={14}
              trackColor="#1e293b"
              trackOnColor="#38bdf8"
              thumbColor="#94a3b8"
              thumbOnColor="#0f172a"
            />
            <div>
              <label
                htmlFor="promo-text"
                className="mb-1 block text-xs font-semibold"
                style={{ color: "var(--text-secondary)" }}
              >
                Teks Pengumuman / Promo
              </label>
              <input
                id="promo-text"
                type="text"
                value={settings.promoBannerText}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    promoBannerText: e.target.value,
                  }))
                }
                placeholder="Contoh: Diskon 20% untuk Paket Express minggu ini"
                className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                style={inputStyle}
              />
            </div>
          </div>

          <h3
            className="pt-2 text-base font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Kontak &amp; Media Sosial
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="wa-number"
                className="mb-1 block text-xs font-semibold"
                style={{ color: "var(--text-secondary)" }}
              >
                Nomor WhatsApp (awalan 62)
              </label>
              <input
                id="wa-number"
                type="text"
                value={settings.whatsappNumber}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    whatsappNumber: e.target.value,
                  }))
                }
                className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                style={inputStyle}
              />
            </div>
            <div>
              <label
                htmlFor="contact-email"
                className="mb-1 block text-xs font-semibold"
                style={{ color: "var(--text-secondary)" }}
              >
                Email Resmi
              </label>
              <input
                id="contact-email"
                type="email"
                value={settings.email}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, email: e.target.value }))
                }
                className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                style={inputStyle}
              />
            </div>
            <div>
              <label
                htmlFor="ig-url"
                className="mb-1 block text-xs font-semibold"
                style={{ color: "var(--text-secondary)" }}
              >
                URL Instagram
              </label>
              <input
                id="ig-url"
                type="url"
                value={settings.instagramUrl}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    instagramUrl: e.target.value,
                  }))
                }
                className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                style={inputStyle}
              />
            </div>
            <div>
              <label
                htmlFor="tt-url"
                className="mb-1 block text-xs font-semibold"
                style={{ color: "var(--text-secondary)" }}
              >
                URL TikTok
              </label>
              <input
                id="tt-url"
                type="url"
                value={settings.tiktokUrl}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    tiktokUrl: e.target.value,
                  }))
                }
                className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                style={inputStyle}
              />
            </div>
          </div>
        </div>

        <div className="glass-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
          <div className="space-y-4">
            <h3
              className="text-base font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              Visibilitas Section Beranda
            </h3>
            <p
              className="text-xs"
              style={{ color: "var(--text-secondary)" }}
            >
              Aktifkan atau sembunyikan bagian tertentu di halaman utama tanpa
              perlu mengubah kode.
            </p>

            <div className="space-y-4 pt-2">
              {(
                [
                  ["showWhyUs", "Mengapa Memilih bikin.in"],
                  ["showServices", "Katalog Layanan & Konsultasi"],
                  ["showPortfolio", "Lingkup Proyek (Showcase)"],
                  ["showPricing", "Pilihan Paket Layanan & Harga"],
                  ["showFaq", "Pertanyaan Umum (FAQ)"],
                ] as const
              ).map(([key, label]) => (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-xl border px-3.5 py-2.5"
                  style={{ borderColor: "var(--surface-border)" }}
                >
                  <span
                    className="text-sm font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {label}
                  </span>
                  <SquishSwitch
                    checked={settings.sections[key]}
                    onChange={(checked) =>
                      setSettings((prev) => ({
                        ...prev,
                        sections: { ...prev.sections, [key]: checked },
                      }))
                    }
                    ariaLabel={label}
                    width={50}
                    height={26}
                    radius={13}
                    trackColor="#1e293b"
                    trackOnColor="#38bdf8"
                    thumbColor="#94a3b8"
                    thumbOnColor="#0f172a"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {feedback ? (
              <p
                className="rounded-xl px-3.5 py-2.5 text-xs font-medium"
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

            <button
              type="submit"
              disabled={saving}
              className="btn-press w-full cursor-pointer rounded-xl px-5 py-3 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{
                backgroundColor: "var(--cta-bg)",
                color: "var(--cta-text)",
              }}
            >
              {saving ? "Menyimpan..." : "Simpan Pengaturan Beranda"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
