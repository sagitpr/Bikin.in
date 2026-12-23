"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import type { PortfolioProjectItem } from "@/data/portfolio";

interface AdminProjectsManagerProps {
  initialProjects: PortfolioProjectItem[];
}

export function AdminProjectsManager({
  initialProjects,
}: AdminProjectsManagerProps) {
  const [projects, setProjects] =
    useState<PortfolioProjectItem[]>(initialProjects);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [summary, setSummary] = useState("");
  const [image, setImage] = useState("");
  const [alt, setAlt] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setFeedback(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as {
        ok?: boolean;
        url?: string;
        message?: string;
      };

      if (!response.ok || !data.ok || !data.url) {
        setFeedback({
          type: "error",
          text: data.message || "Gagal mengunggah gambar.",
        });
        return;
      }

      setImage(data.url);
      setFeedback({
        type: "success",
        text: "Gambar berhasil diunggah dan siap disimpan.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan saat mengunggah gambar.",
      });
    } finally {
      setUploading(false);
    }
  }

  function startEdit(project: PortfolioProjectItem) {
    setEditingId(project.id);
    setTitle(project.title);
    setCategory(project.category);
    setSummary(project.summary);
    setImage(project.image);
    setAlt(project.alt);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setTitle("");
    setCategory("");
    setSummary("");
    setImage("");
    setAlt("");
    setFeedback(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const isEditing = Boolean(editingId);
      const response = await fetch("/api/admin/projects", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isEditing ? { id: editingId } : {}),
          title,
          category,
          summary,
          image,
          alt: alt || undefined,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        project?: PortfolioProjectItem;
        message?: string;
      };

      if (!response.ok || !data.ok || !data.project) {
        setFeedback({
          type: "error",
          text:
            data.message ||
            (isEditing
              ? "Gagal memperbarui proyek."
              : "Gagal menambahkan proyek."),
        });
        return;
      }

      if (isEditing) {
        setProjects((prev) =>
          prev.map((item) =>
            item.id === data.project!.id ? data.project! : item
          )
        );
        setEditingId(null);
      } else {
        setProjects((prev) => [data.project!, ...prev]);
      }

      setTitle("");
      setCategory("");
      setSummary("");
      setImage("");
      setAlt("");
      setFeedback({
        type: "success",
        text: isEditing
          ? "Proyek berhasil diperbarui dan langsung tampil di beranda."
          : "Proyek berhasil ditambahkan dan langsung tampil di halaman utama.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan jaringan saat menyimpan proyek.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setFeedback(null);

    try {
      const response = await fetch(
        `/api/admin/projects?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
      };

      if (!response.ok || !data.ok) {
        setFeedback({
          type: "error",
          text: data.message || "Gagal menghapus proyek.",
        });
        return;
      }

      setProjects((prev) => prev.filter((item) => item.id !== id));
      setFeedback({
        type: "success",
        text: "Proyek berhasil dihapus dari halaman utama.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan saat menghapus proyek.",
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
    <div className="grid gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="glass-card rounded-2xl p-6 sm:p-8 lg:col-span-5"
      >
        <div className="flex items-center justify-between gap-4">
          <h2
            className="text-xl font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            {editingId ? "Edit Proyek Showcase" : "Tambah Proyek Showcase"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="cursor-pointer text-xs font-semibold underline-offset-4 hover:underline"
              style={{ color: "var(--text-secondary)" }}
            >
              Batal
            </button>
          )}
          <Link
            href="/"
            className="text-xs font-semibold underline-offset-4 hover:underline"
            style={{ color: "var(--accent-trace)" }}
          >
            Lihat Beranda →
          </Link>
        </div>

        <p
          className="mt-1 text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          Data yang disimpan akan langsung ditampilkan pada bagian Lingkup
          Proyek yang Kami Tangani.
        </p>

        <div className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="project-title"
              className="mb-1.5 block text-sm font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Judul Proyek
            </label>
            <input
              id="project-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Smart Inventory"
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
              style={inputStyle}
            />
          </div>

          <div>
            <label
              htmlFor="project-category"
              className="mb-1.5 block text-sm font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Kategori
            </label>
            <input
              id="project-category"
              type="text"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Contoh: Web Development & Sistem Bisnis"
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
              style={inputStyle}
            />
          </div>

          <div>
            <label
              htmlFor="project-summary"
              className="mb-1.5 block text-sm font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Deskripsi Singkat
            </label>
            <textarea
              id="project-summary"
              required
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Jelaskan hasil pengerjaan dan cakupan proyek..."
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
              style={inputStyle}
            />
          </div>

          <div>
            <label
              htmlFor="project-image-file"
              className="mb-1.5 block text-sm font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Upload Gambar (PNG, JPG, WEBP, SVG)
            </label>
            <input
              id="project-image-file"
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.svg,image/*"
              onChange={handleFileChange}
              disabled={uploading}
              className="block w-full cursor-pointer rounded-xl border px-3 py-2 text-xs"
              style={inputStyle}
            />
            {uploading ? (
              <p
                className="mt-1.5 text-xs"
                style={{ color: "var(--accent-trace)" }}
              >
                Mengunggah gambar...
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="project-image-url"
              className="mb-1.5 block text-sm font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Path / URL Gambar
            </label>
            <input
              id="project-image-url"
              type="text"
              required
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="/uploads/projects/... atau /images/projects/..."
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
              style={inputStyle}
            />
          </div>

          <div>
            <label
              htmlFor="project-alt"
              className="mb-1.5 block text-sm font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Alt Text Gambar (Opsional)
            </label>
            <input
              id="project-alt"
              type="text"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder="Deskripsi singkat gambar untuk aksesibilitas"
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
              style={inputStyle}
            />
          </div>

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
            disabled={saving || uploading}
            className="btn-press w-full cursor-pointer rounded-xl px-5 py-3 text-sm font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            style={{
              backgroundColor: "var(--cta-bg)",
              color: "var(--cta-text)",
            }}
          >
            {saving
              ? "Menyimpan..."
              : editingId
              ? "Simpan Perubahan"
              : "Simpan & Tampilkan di Beranda"}
          </button>
        </div>
      </form>

      <div className="lg:col-span-7">
        <div className="mb-4 flex items-center justify-between">
          <h2
            className="text-xl font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Daftar Proyek Aktif ({projects.length})
          </h2>
        </div>

        <div className="space-y-4">
          {projects.map((project) => (
            <article
              key={project.id}
              className="glass-card flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <div
                  className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border"
                  style={{
                    borderColor: "var(--surface-border)",
                    backgroundColor: "var(--surface-glass)",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.image}
                    alt={project.alt}
                    className="h-full w-full object-contain p-1.5"
                  />
                </div>
                <div className="min-w-0">
                  <p
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: "var(--accent-trace)" }}
                  >
                    {project.category}
                  </p>
                  <h3
                    className="mt-0.5 text-base font-bold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {project.title}
                  </h3>
                  <p
                    className="mt-1 line-clamp-2 text-xs leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {project.summary}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
                <button
                  type="button"
                  onClick={() => startEdit(project)}
                  className="btn-press cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-opacity hover:opacity-80"
                  style={{
                    borderColor: "var(--surface-border)",
                    color: "var(--text-primary)",
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(project.id)}
                  disabled={deletingId === project.id}
                  className="btn-press cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-opacity hover:opacity-80 disabled:opacity-50"
                  style={{
                    borderColor: "var(--surface-border)",
                    color: "var(--text-primary)",
                  }}
                >
                  {deletingId === project.id ? "Menghapus..." : "Hapus"}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
