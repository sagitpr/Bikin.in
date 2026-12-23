"use client";

import { useMemo, useState, type FormEvent } from "react";
import type {
  OrderRecord,
  OrderServiceType,
  OrderStatus,
  PaymentStatus,
} from "@/lib/order-store";
import { services } from "@/data/services";

interface AdminOrdersManagerProps {
  initialOrders: OrderRecord[];
  onOrdersChange?: (orders: OrderRecord[]) => void;
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  baru: "Baru",
  diproses: "Diproses",
  selesai: "Selesai",
};

const SERVICE_TYPE_LABELS: Record<OrderServiceType, string> = {
  tugas: "Joki Tugas",
  proyek: "Proyek Bisnis",
  konsultasi: "Konsultasi",
};

const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  belum_bayar: "Belum Bayar",
  dp: "DP / Cicilan",
  lunas: "Lunas",
};

const CATEGORY_OPTIONS = [
  ...services.map((s) => ({ value: s.slug, label: s.title })),
  { value: "umum", label: "Umum / Belum Ditentukan" },
];

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function getPaidAmount(order: OrderRecord): number {
  if (order.paymentStatus === "lunas") {
    return order.agreedPrice > 0 ? order.agreedPrice : order.dpAmount;
  }
  if (order.paymentStatus === "dp") {
    return order.dpAmount;
  }
  return 0;
}

function buildWaLink(phone?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8) return null;
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}`;
}

export function AdminOrdersManager({
  initialOrders,
  onOrdersChange,
}: AdminOrdersManagerProps) {
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Edit draft state
  const [editDraft, setEditDraft] = useState<{
    status: OrderStatus;
    serviceType: OrderServiceType;
    category: string;
    deadline: string;
    agreedPrice: string;
    dpAmount: string;
    paymentStatus: PaymentStatus;
    assignedTo: string;
    workSummary: string;
  } | null>(null);

  // Manual add order state
  const [newOrder, setNewOrder] = useState({
    name: "",
    email: "",
    whatsapp: "",
    serviceType: "tugas" as OrderServiceType,
    category: services[0]?.slug ?? "web-development",
    deadline: "",
    brief: "",
    agreedPrice: "",
    dpAmount: "",
    paymentStatus: "belum_bayar" as PaymentStatus,
    assignedTo: "",
    workSummary: "",
  });

  function syncOrders(next: OrderRecord[]) {
    setOrders(next);
    onOrdersChange?.(next);
  }

  const financeSummary = useMemo(() => {
    let totalDeal = 0;
    let totalReceived = 0;
    let lunasCount = 0;
    let tugasCount = 0;
    let proyekCount = 0;
    let konsultasiCount = 0;

    for (const o of orders) {
      totalDeal += o.agreedPrice || 0;
      totalReceived += getPaidAmount(o);
      if (o.paymentStatus === "lunas") lunasCount += 1;
      if (o.serviceType === "proyek") proyekCount += 1;
      else if (o.serviceType === "konsultasi") konsultasiCount += 1;
      else tugasCount += 1;
    }

    return {
      totalDeal,
      totalReceived,
      totalOutstanding: Math.max(0, totalDeal - totalReceived),
      lunasCount,
      tugasCount,
      proyekCount,
      konsultasiCount,
    };
  }, [orders]);

  function openEdit(order: OrderRecord) {
    setEditingId(order.id);
    setEditDraft({
      status: order.status,
      serviceType: order.serviceType,
      category: order.category,
      deadline: order.deadline,
      agreedPrice: String(order.agreedPrice || 0),
      dpAmount: String(order.dpAmount || 0),
      paymentStatus: order.paymentStatus,
      assignedTo: order.assignedTo || "",
      workSummary: order.workSummary || "",
    });
    setFeedback(null);
  }

  async function handleSaveEdit(id: string) {
    if (!editDraft) return;
    setBusyId(id);
    setFeedback(null);

    try {
      const response = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status: editDraft.status,
          serviceType: editDraft.serviceType,
          category: editDraft.category,
          deadline: editDraft.deadline,
          agreedPrice: Number(editDraft.agreedPrice) || 0,
          dpAmount: Number(editDraft.dpAmount) || 0,
          paymentStatus: editDraft.paymentStatus,
          assignedTo: editDraft.assignedTo,
          workSummary: editDraft.workSummary,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        order?: OrderRecord;
        message?: string;
      };
      if (response.ok && data.ok && data.order) {
        syncOrders(orders.map((o) => (o.id === id ? data.order! : o)));
        setEditingId(null);
        setEditDraft(null);
        setFeedback("Laporan pesanan, keuangan & rekapan kerja berhasil disimpan.");
      } else {
        setFeedback(data.message ?? "Gagal menyimpan perubahan.");
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleAddOrder(e: FormEvent) {
    e.preventDefault();
    setBusyId("add");
    setFeedback(null);

    try {
      const response = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newOrder,
          agreedPrice: Number(newOrder.agreedPrice) || 0,
          dpAmount: Number(newOrder.dpAmount) || 0,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        order?: OrderRecord;
        message?: string;
      };
      if (response.ok && data.ok && data.order) {
        syncOrders([data.order, ...orders]);
        setShowAddForm(false);
        setNewOrder({
          name: "",
          email: "",
          whatsapp: "",
          serviceType: "tugas",
          category: services[0]?.slug ?? "web-development",
          deadline: "",
          brief: "",
          agreedPrice: "",
          dpAmount: "",
          paymentStatus: "belum_bayar",
          assignedTo: "",
          workSummary: "",
        });
        setFeedback("Pesanan manual berhasil dicatat.");
      } else {
        setFeedback(data.message ?? "Gagal mencatat pesanan.");
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    setFeedback(null);
    try {
      const response = await fetch(
        `/api/admin/orders?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (response.ok) {
        syncOrders(orders.filter((o) => o.id !== id));
        if (editingId === id) {
          setEditingId(null);
          setEditDraft(null);
        }
        setFeedback("Pesanan dihapus.");
      }
    } finally {
      setBusyId(null);
    }
  }

  function exportCsv() {
    const headers = [
      "ID",
      "Tanggal",
      "Nama",
      "Email",
      "No_WhatsApp",
      "Jenis_Layanan",
      "Kategori",
      "Status_Pengerjaan",
      "Status_Pembayaran",
      "Harga_Deal",
      "Uang_Masuk",
      "Sisa_Tagihan",
      "PIC",
      "Deadline",
      "Brief",
      "Rekapan_Pengerjaan",
    ];
    const escapeCsv = (val: string | number) =>
      `"${String(val ?? "").replace(/"/g, '""')}"`;

    const rows = orders.map((o) => {
      const paid = getPaidAmount(o);
      const remaining = Math.max(0, (o.agreedPrice || 0) - paid);
      return [
        o.id,
        o.createdAt.slice(0, 10),
        o.name,
        o.email || "",
        o.whatsapp || o.contact,
        SERVICE_TYPE_LABELS[o.serviceType],
        o.category,
        STATUS_LABELS[o.status],
        PAYMENT_LABELS[o.paymentStatus],
        o.agreedPrice || 0,
        paid,
        remaining,
        o.assignedTo || "",
        o.deadline,
        o.brief,
        o.workSummary || "",
      ]
        .map(escapeCsv)
        .join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-bikinin-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const visibleOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== "all" && o.status !== filter) return false;
      if (!q) return true;
      return (
        o.name.toLowerCase().includes(q) ||
        (o.email ?? "").toLowerCase().includes(q) ||
        (o.whatsapp ?? o.contact).toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q) ||
        o.brief.toLowerCase().includes(q) ||
        o.workSummary.toLowerCase().includes(q)
      );
    });
  }, [orders, filter, search]);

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
            className="text-xl font-bold tracking-tight sm:text-2xl"
            style={{ color: "var(--text-primary)" }}
          >
            Laporan Pesanan, Keuangan &amp; Rekapan Kerja
          </h2>
          <p
            className="mt-1 text-xs sm:text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            Kelola data klien, kategori tugas/proyek/konsultasi, pembayaran, dan
            rekapan hasil pengerjaan.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="btn-press cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold shadow-sm"
            style={{
              backgroundColor: "var(--cta-bg)",
              color: "var(--cta-text)",
            }}
          >
            {showAddForm ? "Tutup Form" : "+ Catat Pesanan Manual"}
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={orders.length === 0}
            className="btn-press cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
            style={inputStyle}
          >
            Export CSV / Excel
          </button>
        </div>
      </div>

      {/* Ringkasan Laporan Keuangan & Bisnis */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="glass-card rounded-2xl p-4">
          <p
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-secondary)" }}
          >
            Total Nilai Deal
          </p>
          <p
            className="mt-1.5 text-lg font-bold sm:text-xl"
            style={{ color: "var(--text-primary)" }}
          >
            {formatRupiah(financeSummary.totalDeal)}
          </p>
          <p className="mt-1 text-[11px]" style={{ color: "var(--accent-trace)" }}>
            Dari {orders.length} pesanan
          </p>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <p
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-secondary)" }}
          >
            Uang Masuk (DP/Lunas)
          </p>
          <p
            className="mt-1.5 text-lg font-bold sm:text-xl"
            style={{ color: "var(--text-primary)" }}
          >
            {formatRupiah(financeSummary.totalReceived)}
          </p>
          <p className="mt-1 text-[11px]" style={{ color: "var(--accent-trace)" }}>
            {financeSummary.lunasCount} pesanan lunas
          </p>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <p
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-secondary)" }}
          >
            Sisa Tagihan
          </p>
          <p
            className="mt-1.5 text-lg font-bold sm:text-xl"
            style={{ color: "var(--text-primary)" }}
          >
            {formatRupiah(financeSummary.totalOutstanding)}
          </p>
          <p className="mt-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
            Belum dibayar / pelunasan
          </p>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <p
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-secondary)" }}
          >
            Rekap Jenis Layanan
          </p>
          <p
            className="mt-1.5 text-xs font-semibold leading-relaxed sm:text-sm"
            style={{ color: "var(--text-primary)" }}
          >
            Tugas: {financeSummary.tugasCount} · Proyek: {financeSummary.proyekCount} · Konsultasi: {financeSummary.konsultasiCount}
          </p>
        </div>
      </div>

      {/* Form Tambah Pesanan Manual (misal dari WhatsApp) */}
      {showAddForm && (
        <form
          onSubmit={handleAddOrder}
          className="glass-card space-y-4 rounded-2xl p-5 sm:p-6"
        >
          <h3
            className="text-base font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Catat Pesanan Baru (Order WhatsApp / Langsung)
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input
              type="text"
              required
              placeholder="Nama Klien"
              value={newOrder.name}
              onChange={(e) => setNewOrder({ ...newOrder, name: e.target.value })}
              className="rounded-xl border px-3.5 py-2 text-sm outline-none"
              style={inputStyle}
            />
            <input
              type="email"
              placeholder="Email Klien"
              value={newOrder.email}
              onChange={(e) => setNewOrder({ ...newOrder, email: e.target.value })}
              className="rounded-xl border px-3.5 py-2 text-sm outline-none"
              style={inputStyle}
            />
            <input
              type="tel"
              placeholder="No. WhatsApp (08xxx)"
              value={newOrder.whatsapp}
              onChange={(e) =>
                setNewOrder({ ...newOrder, whatsapp: e.target.value })
              }
              className="rounded-xl border px-3.5 py-2 text-sm outline-none"
              style={inputStyle}
            />
            <select
              value={newOrder.serviceType}
              onChange={(e) =>
                setNewOrder({
                  ...newOrder,
                  serviceType: e.target.value as OrderServiceType,
                })
              }
              className="rounded-xl border px-3.5 py-2 text-sm outline-none"
              style={{ ...inputStyle, backgroundColor: "var(--bg-page)" }}
            >
              <option value="tugas">Joki Tugas</option>
              <option value="proyek">Proyek Bisnis</option>
              <option value="konsultasi">Konsultasi</option>
            </select>
            <select
              value={newOrder.category}
              onChange={(e) =>
                setNewOrder({ ...newOrder, category: e.target.value })
              }
              className="rounded-xl border px-3.5 py-2 text-sm outline-none"
              style={{ ...inputStyle, backgroundColor: "var(--bg-page)" }}
            >
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Deadline (misal: 25 Des)"
              value={newOrder.deadline}
              onChange={(e) =>
                setNewOrder({ ...newOrder, deadline: e.target.value })
              }
              className="rounded-xl border px-3.5 py-2 text-sm outline-none"
              style={inputStyle}
            />
            <input
              type="number"
              min={0}
              placeholder="Harga Deal (Rp)"
              value={newOrder.agreedPrice}
              onChange={(e) =>
                setNewOrder({ ...newOrder, agreedPrice: e.target.value })
              }
              className="rounded-xl border px-3.5 py-2 text-sm outline-none"
              style={inputStyle}
            />
            <input
              type="number"
              min={0}
              placeholder="DP / Uang Masuk (Rp)"
              value={newOrder.dpAmount}
              onChange={(e) =>
                setNewOrder({ ...newOrder, dpAmount: e.target.value })
              }
              className="rounded-xl border px-3.5 py-2 text-sm outline-none"
              style={inputStyle}
            />
            <input
              type="text"
              placeholder="PIC / Dikerjakan oleh"
              value={newOrder.assignedTo}
              onChange={(e) =>
                setNewOrder({ ...newOrder, assignedTo: e.target.value })
              }
              className="rounded-xl border px-3.5 py-2 text-sm outline-none"
              style={inputStyle}
            />
          </div>
          <textarea
            rows={2}
            required
            placeholder="Brief / Kebutuhan Klien"
            value={newOrder.brief}
            onChange={(e) => setNewOrder({ ...newOrder, brief: e.target.value })}
            className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
            style={inputStyle}
          />
          <textarea
            rows={2}
            placeholder="Rekapan pengerjaan / deliverable (opsional)"
            value={newOrder.workSummary}
            onChange={(e) =>
              setNewOrder({ ...newOrder, workSummary: e.target.value })
            }
            className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
            style={inputStyle}
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={busyId === "add"}
              className="btn-press cursor-pointer rounded-xl px-5 py-2 text-xs font-semibold"
              style={{
                backgroundColor: "var(--cta-bg)",
                color: "var(--cta-text)",
              }}
            >
              {busyId === "add" ? "Menyimpan..." : "Simpan Pesanan"}
            </button>
          </div>
        </form>
      )}

      {/* Filter & Pencarian */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(["all", "baru", "diproses", "selesai"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className="cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-opacity"
              style={{
                borderColor: "var(--surface-border)",
                backgroundColor:
                  filter === tab ? "var(--cta-bg)" : "var(--surface-glass)",
                color:
                  filter === tab ? "var(--cta-text)" : "var(--text-primary)",
              }}
            >
              {tab === "all" ? `Semua (${orders.length})` : STATUS_LABELS[tab]}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama, email, WA, kategori..."
          className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none sm:w-72"
          style={inputStyle}
        />
      </div>

      {feedback ? (
        <p
          className="rounded-xl border px-4 py-2.5 text-xs font-medium"
          style={{
            borderColor: "var(--surface-border)",
            color: "var(--text-primary)",
          }}
        >
          {feedback}
        </p>
      ) : null}

      {/* Daftar Pesanan */}
      {visibleOrders.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center">
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Belum ada pesanan pada filter ini.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleOrders.map((order) => {
            const isEditing = editingId === order.id && editDraft !== null;
            const paid = getPaidAmount(order);
            const remaining = Math.max(0, (order.agreedPrice || 0) - paid);
            const waUrl = buildWaLink(order.whatsapp || order.contact);

            return (
              <article
                key={order.id}
                className="glass-card space-y-4 rounded-2xl p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase"
                        style={{
                          backgroundColor: "var(--cta-bg)",
                          color: "var(--cta-text)",
                        }}
                      >
                        {SERVICE_TYPE_LABELS[order.serviceType]}
                      </span>
                      <span
                        className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          borderColor: "var(--surface-border)",
                          color: "var(--accent-trace)",
                        }}
                      >
                        {order.category}
                      </span>
                      <span
                        className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          borderColor: "var(--surface-border)",
                          color: "var(--text-primary)",
                        }}
                      >
                        {STATUS_LABELS[order.status]} ·{" "}
                        {PAYMENT_LABELS[order.paymentStatus]}
                      </span>
                    </div>

                    <h3
                      className="pt-1 text-base font-bold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {order.name}
                    </h3>

                    <div
                      className="flex flex-wrap gap-x-4 gap-y-1 text-xs"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {order.email && <span>Email: {order.email}</span>}
                      {(order.whatsapp || order.contact) && (
                        <span>
                          Telp/WA:{" "}
                          {waUrl ? (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline"
                              style={{ color: "var(--text-primary)" }}
                            >
                              {order.whatsapp || order.contact}
                            </a>
                          ) : (
                            order.whatsapp || order.contact
                          )}
                        </span>
                      )}
                      <span>Deadline: {order.deadline}</span>
                      {order.assignedTo && <span>PIC: {order.assignedTo}</span>}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        isEditing ? setEditingId(null) : openEdit(order)
                      }
                      className="btn-press cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold"
                      style={inputStyle}
                    >
                      {isEditing ? "Tutup" : "Kelola & Keuangan"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(order.id)}
                      disabled={busyId === order.id}
                      className="btn-press cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold disabled:opacity-50"
                      style={inputStyle}
                    >
                      Hapus
                    </button>
                  </div>
                </div>

                {/* Info Keuangan Ringkas */}
                <div
                  className="grid grid-cols-3 gap-2 rounded-xl border p-3 text-xs"
                  style={{ borderColor: "var(--surface-border)" }}
                >
                  <div>
                    <span style={{ color: "var(--text-secondary)" }}>
                      Nilai Deal
                    </span>
                    <p
                      className="font-bold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {formatRupiah(order.agreedPrice)}
                    </p>
                  </div>
                  <div>
                    <span style={{ color: "var(--text-secondary)" }}>
                      Uang Masuk
                    </span>
                    <p
                      className="font-bold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {formatRupiah(paid)}
                    </p>
                  </div>
                  <div>
                    <span style={{ color: "var(--text-secondary)" }}>
                      Sisa Tagihan
                    </span>
                    <p
                      className="font-bold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {formatRupiah(remaining)}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-xs leading-relaxed sm:text-sm">
                  <p style={{ color: "var(--text-secondary)" }}>
                    <strong style={{ color: "var(--text-primary)" }}>
                      Brief Klien:
                    </strong>{" "}
                    {order.brief}
                  </p>
                  {order.workSummary && (
                    <p style={{ color: "var(--text-secondary)" }}>
                      <strong style={{ color: "var(--text-primary)" }}>
                        Rekapan Pengerjaan:
                      </strong>{" "}
                      {order.workSummary}
                    </p>
                  )}
                </div>

                {/* Editor Keuangan, Kategori & Rekapan Kerja */}
                {isEditing && editDraft && (
                  <div
                    className="space-y-4 border-t pt-4"
                    style={{ borderColor: "var(--surface-border)" }}
                  >
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <label
                          className="mb-1 block text-[11px] font-semibold uppercase"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          Jenis Layanan
                        </label>
                        <select
                          value={editDraft.serviceType}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              serviceType: e.target.value as OrderServiceType,
                            })
                          }
                          className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                          style={{
                            ...inputStyle,
                            backgroundColor: "var(--bg-page)",
                          }}
                        >
                          <option value="tugas">Joki Tugas</option>
                          <option value="proyek">Proyek Bisnis</option>
                          <option value="konsultasi">Konsultasi</option>
                        </select>
                      </div>

                      <div>
                        <label
                          className="mb-1 block text-[11px] font-semibold uppercase"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          Kategori
                        </label>
                        <select
                          value={editDraft.category}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              category: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                          style={{
                            ...inputStyle,
                            backgroundColor: "var(--bg-page)",
                          }}
                        >
                          {CATEGORY_OPTIONS.map((c) => (
                            <option key={c.value} value={c.value}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          className="mb-1 block text-[11px] font-semibold uppercase"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          Status Pengerjaan
                        </label>
                        <select
                          value={editDraft.status}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              status: e.target.value as OrderStatus,
                            })
                          }
                          className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                          style={{
                            ...inputStyle,
                            backgroundColor: "var(--bg-page)",
                          }}
                        >
                          <option value="baru">Baru</option>
                          <option value="diproses">Diproses</option>
                          <option value="selesai">Selesai</option>
                        </select>
                      </div>

                      <div>
                        <label
                          className="mb-1 block text-[11px] font-semibold uppercase"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          Status Pembayaran
                        </label>
                        <select
                          value={editDraft.paymentStatus}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              paymentStatus: e.target.value as PaymentStatus,
                            })
                          }
                          className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                          style={{
                            ...inputStyle,
                            backgroundColor: "var(--bg-page)",
                          }}
                        >
                          <option value="belum_bayar">Belum Bayar</option>
                          <option value="dp">DP / Cicilan</option>
                          <option value="lunas">Lunas</option>
                        </select>
                      </div>

                      <div>
                        <label
                          className="mb-1 block text-[11px] font-semibold uppercase"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          Harga Deal (Rp)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={editDraft.agreedPrice}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              agreedPrice: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                          style={inputStyle}
                        />
                      </div>

                      <div>
                        <label
                          className="mb-1 block text-[11px] font-semibold uppercase"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          Uang Masuk / DP (Rp)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={editDraft.dpAmount}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              dpAmount: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                          style={inputStyle}
                        />
                      </div>

                      <div>
                        <label
                          className="mb-1 block text-[11px] font-semibold uppercase"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          Deadline
                        </label>
                        <input
                          type="text"
                          value={editDraft.deadline}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              deadline: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                          style={inputStyle}
                        />
                      </div>

                      <div>
                        <label
                          className="mb-1 block text-[11px] font-semibold uppercase"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          PIC / Eksekutor
                        </label>
                        <input
                          type="text"
                          value={editDraft.assignedTo}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              assignedTo: e.target.value,
                            })
                          }
                          placeholder="Nama penanggung jawab"
                          className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                          style={inputStyle}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        className="mb-1 block text-[11px] font-semibold uppercase"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        Rekapan Apa Saja yang Dikerjakan
                      </label>
                      <textarea
                        rows={3}
                        value={editDraft.workSummary}
                        onChange={(e) =>
                          setEditDraft({
                            ...editDraft,
                            workSummary: e.target.value,
                          })
                        }
                        placeholder="Catat daftar fitur/bagian yang dikerjakan, revisi, link hasil, dan catatan serah terima..."
                        className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                        style={inputStyle}
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="btn-press cursor-pointer rounded-xl border px-4 py-2 text-xs font-semibold"
                        style={inputStyle}
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSaveEdit(order.id)}
                        disabled={busyId === order.id}
                        className="btn-press cursor-pointer rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
                        style={{
                          backgroundColor: "var(--cta-bg)",
                          color: "var(--cta-text)",
                        }}
                      >
                        {busyId === order.id ? "Menyimpan..." : "Simpan Laporan"}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
