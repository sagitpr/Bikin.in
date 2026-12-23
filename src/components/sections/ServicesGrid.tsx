"use client";

import Link from "next/link";
import type { PointerEvent } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import type { ServiceItem } from "@/types/service";
import { useTheme } from "@/components/providers/ThemeProvider";

function ServiceIcon({ slug }: { slug: string }) {
  switch (slug) {
    case "makalah-dokumen":
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
          <path d="M14 2v4a2 2 0 0 0 2 2h4" />
          <path d="M10 9H8" />
          <path d="M16 13H8" />
          <path d="M16 17H8" />
        </svg>
      );
    case "web-development":
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
    case "ui-ux-design":
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect width="7" height="9" x="3" y="3" rx="1" />
          <rect width="7" height="5" x="14" y="3" rx="1" />
          <rect width="7" height="9" x="14" y="12" rx="1" />
          <rect width="7" height="5" x="3" y="16" rx="1" />
        </svg>
      );
    case "mobile-apps":
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
          <path d="M12 18h.01" />
        </svg>
      );
    case "machine-learning":
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
          <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
          <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" />
        </svg>
      );
    case "data-science":
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 3v16a2 2 0 0 0 2 2h16" />
          <path d="M18 17V9" />
          <path d="M13 17V5" />
          <path d="M8 17v-3" />
        </svg>
      );
    default:
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <rect x="9" y="9" width="6" height="6" />
          <path d="M15 2v2" />
          <path d="M15 20v2" />
          <path d="M2 15h2" />
          <path d="M2 9h2" />
          <path d="M20 15h2" />
          <path d="M20 9h2" />
          <path d="M9 2v2" />
          <path d="M9 20v2" />
        </svg>
      );
  }
}

function ServiceCard({
  service,
  index,
}: {
  service: ServiceItem;
  index: number;
}) {
  const { theme } = useTheme();
  const isWhite = theme === "white";
  const prefersReduced = useReducedMotion();

  const mouseX = useMotionValue(-200);
  const mouseY = useMotionValue(-200);

  const spotlightBg = useMotionTemplate`radial-gradient(240px circle at ${mouseX}px ${mouseY}px, ${
    isWhite ? "rgba(10, 86, 184, 0.09)" : "rgba(255, 255, 255, 0.18)"
  }, transparent 80%)`;

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={prefersReduced ? undefined : { y: -6, scale: 1.015 }}
      whileTap={prefersReduced ? undefined : { scale: 0.985 }}
      transition={{
        opacity: { duration: 0.4, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] },
        y: { type: "spring", stiffness: 280, damping: 24, mass: 0.8 },
        scale: { type: "spring", stiffness: 320, damping: 24 },
      }}
      onPointerMove={handlePointerMove}
      className="group relative flex h-full"
    >
      <Link
        href={`/layanan/${service.slug}`}
        className="glass-card relative flex w-full flex-col justify-between overflow-hidden rounded-2xl p-6 theme-transition"
      >
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: spotlightBg }}
          />
        )}

        <div className="relative z-10">
          <div className="flex items-center">
            <span
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3"
              style={{
                backgroundColor: "var(--cta-bg)",
                color: "var(--cta-text)",
              }}
            >
              <ServiceIcon slug={service.slug} />
            </span>
          </div>

          <h3
            className="mt-4 text-lg font-bold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            {service.title}
          </h3>
          <p
            className="mt-2 text-sm leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            {service.shortDescription}
          </p>

          <ul
            className="mt-4 space-y-1.5 text-xs"
            style={{ color: "var(--text-secondary)" }}
          >
            {service.deliverables.slice(0, 2).map((item) => (
              <li key={item} className="flex items-start gap-1.5">
                <span aria-hidden="true" style={{ color: "var(--text-primary)" }}>
                  ✓
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          className="relative z-10 mt-6 flex flex-col gap-2 pt-4"
          style={{ borderTop: "1px solid var(--surface-border)" }}
        >
          <span
            className="text-xs"
            style={{ color: "var(--text-secondary)" }}
          >
            {service.estimatedDays}
          </span>
          <span
            className="inline-flex items-center gap-1 text-sm font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            <span>Lihat Detail</span>
            <span
              aria-hidden="true"
              className="transition-transform duration-300 ease-out group-hover:translate-x-1.5"
            >
              →
            </span>
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

export function ServicesGrid({ services }: { services: ServiceItem[] }) {
  return (
    <div className="mt-8 sm:mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
      {services.map((service, index) => (
        <ServiceCard key={service.slug} service={service} index={index} />
      ))}
    </div>
  );
}
