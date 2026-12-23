"use client";

import Link from "next/link";
import StarBorder from "@/components/ui/StarBorder";
import { useTheme } from "@/components/providers/ThemeProvider";

interface HeroCtaButtonsProps {
  waUrl: string;
}

export function HeroCtaButtons({ waUrl }: HeroCtaButtonsProps) {
  const { theme } = useTheme();
  const isWhite = theme === "white";

  return (
    <div
      className="animate-welcome mt-6 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4"
      style={{ animationDelay: "360ms" }}
    >
      <StarBorder
        as="a"
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        theme={isWhite ? "light" : "dark"}
        color={isWhite ? "#0a56b8" : "#ffffff"}
        trailColor={isWhite ? "#3b82f6" : "#93c5fd"}
        backgroundColor="var(--cta-bg)"
        textColor="var(--cta-text)"
        borderColor="var(--surface-border)"
        duration={4}
        direction="clockwise"
        stars={1}
        trailLength={0.3}
        thickness={1.5}
        radius={12}
        glow={0.6}
        hover="lap"
        sparkle={false}
        clickPulse
        className="btn-press w-full sm:w-auto justify-center px-6 py-3 text-sm font-semibold shadow-sm"
      >
        Konsultasi via WhatsApp
      </StarBorder>

      <StarBorder
        as={Link}
        href="/layanan"
        theme={isWhite ? "light" : "dark"}
        color={isWhite ? "#0a56b8" : "#ffffff"}
        trailColor={isWhite ? "#60a5fa" : "#bae6fd"}
        backgroundColor="var(--surface-glass)"
        textColor="var(--text-primary)"
        borderColor="var(--surface-border)"
        duration={5}
        direction="counterclockwise"
        stars={1}
        trailLength={0.25}
        thickness={1}
        radius={12}
        glow={0.45}
        hover="lap"
        sparkle={false}
        clickPulse
        className="glass-card btn-press w-full sm:w-auto justify-center px-6 py-3 text-sm font-semibold"
      >
        Lihat Katalog Layanan
      </StarBorder>
    </div>
  );
}
