"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import GlassSurface from "@/components/ui/GlassSurface";

const dockItems = [
  {
    label: "Beranda",
    href: "/",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    label: "Contact",
    href: "/order",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      </svg>
    ),
  },
  {
    label: "Admin",
    href: "/admin",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
];

export function MobileGlassDock() {
  const pathname = usePathname();

  if (!pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <div className="fixed inset-x-4 bottom-4 z-50 md:hidden">
      <GlassSurface
        width="100%"
        height={64}
        borderRadius={32}
        tint="auto"
        tintOpacity={0.35}
        frost={12}
        refraction={1}
        depth={18}
        zoom={1}
        dispersion={0}
        shine={1}
        lightAngle={315}
        shadow={0.5}
        saturation={1.1}
        brightness={1}
        elasticity={0.85}
        followPointer
        adaptive
        intro={false}
      >
        <nav
          aria-label="Navigasi cepat mobile"
          className="grid w-full grid-cols-3 items-center px-3"
        >
          {dockItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`btn-press flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-semibold transition-opacity ${
                  isActive ? "opacity-100" : "opacity-75 hover:opacity-100"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </GlassSurface>
    </div>
  );
}
