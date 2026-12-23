"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  if (!pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
        className="btn-press inline-flex h-10 w-10 items-center justify-center rounded-lg cursor-pointer"
        style={{
          backgroundColor: "var(--surface-glass)",
          border: "1px solid var(--surface-border)",
          color: "var(--text-primary)",
        }}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {open ? (
            <>
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </>
          ) : (
            <>
              <path d="M4 6h16" />
              <path d="M4 12h16" />
              <path d="M4 18h16" />
            </>
          )}
        </svg>
      </button>

      {open && (
        <div
          id="mobile-menu"
          className="glass-card absolute inset-x-4 top-[calc(100%+0.5rem)] z-50 rounded-2xl p-4 shadow-lg"
        >
          <nav aria-label="Navigasi mobile" className="flex flex-col gap-1">
            {siteConfig.navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium transition-opacity hover:opacity-80"
                style={{ color: "var(--text-primary)" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}
