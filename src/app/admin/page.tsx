import type { Metadata } from "next";
import { AdminDashboardShell } from "@/components/admin/AdminDashboardShell";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";
import { requireAdminSession } from "@/lib/admin-auth";
import { getPortfolioProjects } from "@/lib/portfolio-store";
import { getPricingTiers } from "@/lib/pricing-store";
import { getSiteSettings } from "@/lib/site-settings-store";
import { getOrders } from "@/lib/order-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const session = await requireAdminSession();

  const [projects, tiers, settings, orders] = await Promise.all([
    getPortfolioProjects(),
    getPricingTiers(),
    getSiteSettings(),
    getOrders(),
  ]);

  return (
    <section className="mx-auto max-w-6xl space-y-6 overflow-x-hidden px-4 pt-6 pb-28 sm:pt-10 md:pb-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: "var(--accent-trace)" }}
        >
          Sesi Aktif: {session.sub}
        </span>
        <AdminLogoutButton />
      </div>

      <AdminDashboardShell
        initialProjects={projects}
        initialTiers={tiers}
        initialSettings={settings}
        initialOrders={orders}
      />
    </section>
  );
}
