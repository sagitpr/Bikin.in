import type { Metadata } from "next";
import { AdminDashboardShell } from "@/components/admin/AdminDashboardShell";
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
  const [projects, tiers, settings, orders] = await Promise.all([
    getPortfolioProjects(),
    getPricingTiers(),
    getSiteSettings(),
    getOrders(),
  ]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <AdminDashboardShell
        initialProjects={projects}
        initialTiers={tiers}
        initialSettings={settings}
        initialOrders={orders}
      />
    </section>
  );
}
