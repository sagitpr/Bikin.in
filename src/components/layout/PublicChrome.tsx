"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeSwitcher } from "@/components/ui/ThemeSwitcher";

interface PublicChromeProps {
  navbar: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

export function PublicChrome({ navbar, footer, children }: PublicChromeProps) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="sticky top-0 z-50 glass-header theme-transition">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
            <div className="flex items-center gap-2.5 shrink-0">
              <BrandLogo />
              <span
                className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest"
                style={{
                  backgroundColor: "var(--surface-glass)",
                  border: "1px solid var(--surface-border)",
                  color: "var(--text-secondary)",
                }}
              >
                Admin
              </span>
            </div>
            <ThemeSwitcher />
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {navbar}
      <main className="flex-1">{children}</main>
      {footer}
    </div>
  );
}
