"use client";

import { useMemo, useState } from "react";
import ActivityRibbon from "@/components/ui/ActivityRibbon";
import { AdminProjectsManager } from "@/components/admin/AdminProjectsManager";
import { AdminPricingManager } from "@/components/admin/AdminPricingManager";
import { AdminSettingsManager } from "@/components/admin/AdminSettingsManager";
import { AdminOrdersManager } from "@/components/admin/AdminOrdersManager";
import { AdminLiveChat } from "@/components/admin/AdminLiveChat";
import { AdminProgressNotifier } from "@/components/admin/AdminProgressNotifier";
import type { PortfolioProjectItem } from "@/data/portfolio";
import type { PricingTier } from "@/types/service";
import type { SiteSettings } from "@/lib/site-settings-store";
import type { OrderRecord } from "@/lib/order-store";

type AdminTab =
  | "overview"
  | "chat"
  | "email"
  | "orders"
  | "settings"
  | "projects"
  | "pricing";

interface AdminDashboardShellProps {
  initialProjects: PortfolioProjectItem[];
  initialTiers: PricingTier[];
  initialSettings: SiteSettings;
  initialOrders: OrderRecord[];
}

export function AdminDashboardShell({
  initialProjects,
  initialTiers,
  initialSettings,
  initialOrders,
}: AdminDashboardShellProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);

  const newOrdersCount = useMemo(
    () => orders.filter((o) => o.status === "baru").length,
    [orders]
  );

  // Build 14-day order activity series from real orders
  const activityData = useMemo(() => {
    const days: { key: string; label: string; value: number }[] = [];
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
      });
      days.push({ key, label, value: 0 });
    }
    const byKey = new Map(days.map((d) => [d.key, d]));
    for (const order of orders) {
      const key = order.createdAt.slice(0, 10);
      const bucket = byKey.get(key);
      if (bucket) bucket.value += 1;
    }
    return days.map(({ label, value }) => ({ label, value }));
  }, [orders]);

  const activeSectionsCount = Object.values(initialSettings.sections).filter(
    Boolean
  ).length;

  const tabs: { id: AdminTab; label: string; shortLabel: string; badge?: number }[] = [
    { id: "overview", label: "Dashboard", shortLabel: "Home" },
    { id: "chat", label: "Live Chat", shortLabel: "Chat" },
    { id: "email", label: "Kirim Email", shortLabel: "Email" },
    {
      id: "orders",
      label: "Pesanan Masuk",
      shortLabel: "Order",
      badge: newOrdersCount || undefined,
    },
    { id: "settings", label: "Pengaturan Beranda", shortLabel: "Beranda" },
    { id: "projects", label: "Showcase Proyek", shortLabel: "Proyek" },
    { id: "pricing", label: "Paket & Diskon", shortLabel: "Paket" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: "var(--accent-trace)" }}
        >
          Panel Admin bikin.in
        </span>
        <h1
          className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl"
          style={{ color: "var(--text-primary)" }}
        >
          Dashboard &amp; Pengaturan Situs
        </h1>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        {/* Side Navigation untuk Laptop / PC */}
        <aside
          aria-label="Sidebar Admin"
          className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-24"
        >
          <nav className="glass-card space-y-1.5 rounded-2xl p-3">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className="btn-press flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-all"
                  style={{
                    backgroundColor: active ? "var(--cta-bg)" : "transparent",
                    color: active ? "var(--cta-text)" : "var(--text-primary)",
                  }}
                >
                  <span>{tab.label}</span>
                  {tab.badge ? (
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                      style={{
                        backgroundColor: active
                          ? "var(--cta-text)"
                          : "var(--cta-bg)",
                        color: active ? "var(--cta-bg)" : "var(--cta-text)",
                      }}
                    >
                      {tab.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Konten Utama Dashboard */}
        <div className="min-w-0 flex-1 space-y-8">

      {activeTab === "overview" ? (
        <div className="space-y-6 sm:space-y-8">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {[
              {
                label: "Total Brief Masuk",
                value: String(orders.length),
                sub: `${newOrdersCount} perlu ditindaklanjuti`,
              },
              {
                label: "Proyek Showcase",
                value: String(initialProjects.length),
                sub: "Tampil di slider beranda",
              },
              {
                label: "Paket Layanan",
                value: String(initialTiers.length),
                sub: "Aktif di beranda & /harga",
              },
              {
                label: "Section Beranda Aktif",
                value: `${activeSectionsCount} / 5`,
                sub: initialSettings.promoBannerEnabled
                  ? "Banner promo aktif"
                  : "Banner promo nonaktif",
              },
            ].map((stat) => (
              <div key={stat.label} className="glass-card rounded-2xl p-3.5 sm:p-5">
                <p
                  className="text-[11px] font-semibold uppercase tracking-wider sm:text-xs"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {stat.label}
                </p>
                <p
                  className="mt-1.5 text-2xl font-bold sm:mt-2 sm:text-3xl"
                  style={{ color: "var(--text-primary)" }}
                >
                  {stat.value}
                </p>
                <p
                  className="mt-1 text-xs"
                  style={{ color: "var(--accent-trace)" }}
                >
                  {stat.sub}
                </p>
              </div>
            ))}
          </div>

          <div className="grid min-w-0 gap-6 lg:grid-cols-12">
            <div className="glass-card min-w-0 overflow-hidden rounded-2xl p-4 sm:p-6 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2
                    className="text-base font-bold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Aktivitas Brief Masuk (14 Hari Terakhir)
                  </h2>
                  <p
                    className="text-xs"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Geser grafik untuk melihat jumlah brief per tanggal.
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <ActivityRibbon
                  label="Brief masuk"
                  unit="order"
                  data={activityData}
                  color="#38bdf8"
                  width={520}
                  height={130}
                  strokeWidth={2.25}
                  rounded
                  showGrid
                  showDelta
                  showRange
                />
              </div>
            </div>

            <div className="glass-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
              <div>
                <h2
                  className="text-base font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Aksi Cepat Admin
                </h2>
                <p
                  className="mt-1 text-xs"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Pilih modul yang ingin Anda kelola sekarang:
                </p>
                <div className="mt-4 grid gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab("settings")}
                    className="btn-press flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold"
                    style={{
                      borderColor: "var(--surface-border)",
                      color: "var(--text-primary)",
                    }}
                  >
                    <span>Edit Teks Hero &amp; Section Beranda</span>
                    <span aria-hidden="true">→</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("pricing")}
                    className="btn-press flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold"
                    style={{
                      borderColor: "var(--surface-border)",
                      color: "var(--text-primary)",
                    }}
                  >
                    <span>Atur Harga Paket &amp; Diskon</span>
                    <span aria-hidden="true">→</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("projects")}
                    className="btn-press flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold"
                    style={{
                      borderColor: "var(--surface-border)",
                      color: "var(--text-primary)",
                    }}
                  >
                    <span>Tambah / Hapus Showcase Proyek</span>
                    <span aria-hidden="true">→</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    className="btn-press flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold"
                    style={{
                      borderColor: "var(--surface-border)",
                      color: "var(--text-primary)",
                    }}
                  >
                    <span>Cek Pesanan / Brief Klien ({orders.length})</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {activeTab === "chat" ? <AdminLiveChat /> : null}

      {activeTab === "email" ? <AdminProgressNotifier /> : null}

      {activeTab === "orders" ? (
        <AdminOrdersManager
          initialOrders={orders}
          onOrdersChange={setOrders}
        />
      ) : null}

      {activeTab === "settings" ? (
        <AdminSettingsManager initialSettings={initialSettings} />
      ) : null}

      {activeTab === "projects" ? (
        <AdminProjectsManager initialProjects={initialProjects} />
      ) : null}

      {activeTab === "pricing" ? (
        <AdminPricingManager initialTiers={initialTiers} />
      ) : null}
        </div>
      </div>

      {/* Bottom Navbar untuk Mobile */}
      <nav
        aria-label="Navigasi Admin Mobile"
        className="glass-card fixed inset-x-3 bottom-3 z-50 flex items-center gap-1.5 overflow-x-auto rounded-2xl p-2 shadow-2xl lg:hidden"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="btn-press relative flex min-w-[64px] shrink-0 cursor-pointer flex-col items-center justify-center rounded-xl px-2.5 py-2 text-[11px] font-semibold transition-all"
              style={{
                backgroundColor: active ? "var(--cta-bg)" : "transparent",
                color: active ? "var(--cta-text)" : "var(--text-primary)",
              }}
            >
              <span>{tab.shortLabel}</span>
              {tab.badge ? (
                <span
                  className="mt-0.5 rounded-full px-1.5 text-[9px] font-bold"
                  style={{
                    backgroundColor: active
                      ? "var(--cta-text)"
                      : "var(--cta-bg)",
                    color: active ? "var(--cta-bg)" : "var(--cta-text)",
                  }}
                >
                  {tab.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
