"use client";

import Image from "next/image";
import { useTheme } from "@/components/providers/ThemeProvider";

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = "" }: BrandLogoProps) {
  const { theme } = useTheme();
  const isWhite = theme === "white";

  return (
    <span className={`relative inline-flex h-8 w-[106px] items-center select-none ${className}`}>
      <Image
        src="/images/logos/logo-bikin-white.svg"
        alt={isWhite ? "" : "bikin.in"}
        aria-hidden={isWhite}
        width={120}
        height={36}
        priority
        draggable={false}
        className={`pointer-events-none select-none absolute left-0 top-0 h-8 w-auto ${
          isWhite ? "opacity-0" : "opacity-100"
        }`}
      />
      <Image
        src="/images/logos/logo-bikin-black.svg"
        alt={isWhite ? "bikin.in" : ""}
        aria-hidden={!isWhite}
        width={120}
        height={36}
        priority
        draggable={false}
        className={`pointer-events-none select-none absolute left-0 top-0 h-8 w-auto ${
          isWhite ? "opacity-100" : "opacity-0"
        }`}
      />
    </span>
  );
}
