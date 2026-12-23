"use client";

import { useState } from "react";
import LiquidDrag, { type LiquidDragItem } from "@/components/ui/LiquidDrag";
import { useTheme } from "@/components/providers/ThemeProvider";
import {
  portfolioProjects,
  type PortfolioProjectItem,
} from "@/data/portfolio";

interface PortfolioShowcaseSectionProps {
  projects?: PortfolioProjectItem[];
}

export function PortfolioShowcaseSection({
  projects = portfolioProjects,
}: PortfolioShowcaseSectionProps) {
  const { theme } = useTheme();
  const isWhite = theme === "white";
  const [activeIndex, setActiveIndex] = useState(0);

  if (!projects.length) return null;

  const items: LiquidDragItem[] = projects.map((slide) => ({
    title: slide.title,
    image: slide.image,
    imageScale: slide.imageScale ?? 1.08,
    alt: slide.alt,
    background: isWhite ? "#ffffff" : "#0a56b8",
    color: isWhite ? "#0f172a" : "#ffffff",
  }));

  const activeSlide = projects[activeIndex] ?? projects[0];

  return (
    <section className="py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4">
        <h2
          className="text-2xl font-bold tracking-tight sm:text-3xl"
          style={{ color: "var(--text-primary)" }}
        >
          Lingkup Proyek yang Kami Tangani
        </h2>
      </div>

      <div className="mt-6 h-[280px] w-full sm:h-[400px] md:h-[480px]">
        <LiquidDrag
          items={items}
          initialIndex={0}
          duration={0.85}
          dragSensitivity={1}
          distortion={1}
          dispersion={1}
          shine={1}
          titleSize={1}
          imageSize={1}
          rotateImages={false}
          fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
          fontWeight={700}
          maxDpr={2}
          autoPlayInterval={4500}
          draggable
          keyboard
          showArrows={false}
          loop
          onIndexChange={setActiveIndex}
          ariaLabel="Showcase lingkup proyek bikin.in"
        />
      </div>

      <div className="mx-auto mt-4 flex max-w-6xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p
            className="text-sm font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            {activeSlide.title} — {activeSlide.category}
          </p>
          <p
            className="mt-0.5 text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            {activeSlide.summary}
          </p>
        </div>
        <span
          className="font-mono text-xs font-semibold shrink-0"
          style={{ color: "var(--accent-trace)" }}
        >
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(projects.length).padStart(2, "0")}
        </span>
      </div>
    </section>
  );
}
