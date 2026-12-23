"use client";

import { useState } from "react";
import type { OrderRecord, OrderStatus } from "@/lib/order-store";

interface AdminOrdersManagerProps {
  initialOrders: OrderRecord[];
  onOrdersChange?: (orders: OrderRecord[]) => void;
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  baru: "Baru",
  diproses: "Diproses",
  selesai: "Selesai",
};

export function AdminOrdersManager({
  initialOrders,
  onOrdersChange,
}: AdminOrdersManagerProps) {
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  function syncOrders(next: OrderRecord[]) {
    setOrders(next);
    onOrdersChange?.(next);
  }

  async function handleStatusChange(id: string, status: OrderStatus) {
    setBusyId(id);
    setFeedback(null);
    try {
      const response = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        order?: OrderRecord;
      };
      if (response.ok && data.ok && data.order) {
        syncOrders(orders.map((o) => (o.id === id ? data.order! : o)));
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
        setFeedback("Pesanan dihapus.");
      }
    } finally {
      setBusyId(null);
    }
  }

  const visibleOrders =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            className="text-2xl font-bold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            Pesanan &amp; Brief Masuk ({orders.length})
          </h2>
          <p
            className="mt-1 text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            Semua brief yang dikirim klien melalui halaman Contact / Order
            otomatis masuk ke sini.
          </p>
        </div>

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
              {tab === "all" ? "Semua" : STATUS_LABELS[tab]}
            </button>
          ))}
        </div>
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

      {visibleOrders.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center">
          <p
            className="text-sm font-medium"
            style={{ color: "var(--text-secondary)" }}
          >
            Belum ada pesanan pada filter ini.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleOrders.map((order) => (
            <article
              key={order.id}
              className="glass-card flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase"
                    style={{
                      backgroundColor: "var(--cta-bg)",
                      color: "var(--cta-text)",
                    }}
                  >
                    {STATUS_LABELS[order.status]}
                  </span>
                  <span
                    className="text-xs font-semibold"
                    style={{ color: "var(--accent-trace)" }}
                  >
                    {order.category}
                  </span>
                  <span
                    className="text-xs"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    • Deadline: {order.deadline}
                  </span>
                </div>

                <h3
                  className="text-base font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {order.name}{" "}
                  <span
                    className="text-xs font-normal"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    ({order.contact})
                  </span>
                </h3>

                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {order.brief}
                </p>

                <p
                  className="text-[11px]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Masuk:{" "}
                  {new Date(order.createdAt).toLocaleString("id-ID", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <select
                  aria-label={`Ubah status pesanan ${order.name}`}
                  value={order.status}
                  disabled={busyId === order.id}
                  onChange={(e) =>
                    handleStatusChange(
                      order.id,
                      e.target.value as OrderStatus
                    )
                  }
                  className="rounded-xl border px-3 py-2 text-xs font-semibold outline-none"
                  style={{
                    backgroundColor: "var(--surface-glass)",
                    borderColor: "var(--surface-border)",
                    color: "var(--text-primary)",
                  }}
                >
                  <option value="baru" className="text-slate-900">
                    Baru
                  </option>
                  <option value="diproses" className="text-slate-900">
                    Diproses
                  </option>
                  <option value="selesai" className="text-slate-900">
                    Selesai
                  </option>
                </select>

                <button
                  type="button"
                  onClick={() => handleDelete(order.id)}
                  disabled={busyId === order.id}
                  className="btn-press cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition-opacity hover:opacity-80 disabled:opacity-50"
                  style={{
                    borderColor: "var(--surface-border)",
                    color: "var(--text-primary)",
                  }}
                >
                  Hapus
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
