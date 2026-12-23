"use client";

import Image from "next/image";
import { useTheme } from "@/components/providers/ThemeProvider";

export function HeroBackground() {
  const { theme } = useTheme();
  const isWhite = theme === "white";

  return (
    <>
      <Image
        src="/assets/Background/Background-atas.jpeg"
        alt=""
        fill
        priority
        sizes="100vw"
        draggable={false}
        aria-hidden="true"
        className={`pointer-events-none select-none object-cover object-right transition-opacity duration-300 ${
          isWhite ? "opacity-0" : "opacity-100"
        }`}
      />
      <Image
        src="/assets/Background/Background-atas-white.jpeg"
        alt=""
        fill
        priority
        sizes="100vw"
        draggable={false}
        aria-hidden="true"
        className={`pointer-events-none select-none object-cover object-right transition-opacity duration-300 ${
          isWhite ? "opacity-100" : "opacity-0"
        }`}
      />
    </>
  );
}
