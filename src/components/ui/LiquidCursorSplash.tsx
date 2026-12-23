"use client";

import { useEffect, useState } from "react";
import SplashCursor from "@/components/ui/SplashCursor";
import { useTheme } from "@/components/providers/ThemeProvider";

export function LiquidCursorSplash() {
  const { theme } = useTheme();
  const isWhite = theme === "white";
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <SplashCursor
      rainbow={false}
      colors={
        isWhite
          ? ["#60a5fa", "#93c5fd", "#3b82f6"]
          : ["#ffffff", "#bae6fd", "#60a5fa"]
      }
      theme={isWhite ? "light" : "dark"}
      size={isMobile ? 0.5 : 0.65}
      force={0.75}
      swirl={3}
      trail={0.75}
      clickSplash
      colorSpeed={1}
      intensity={isWhite ? 0.25 : 0.38}
      momentum={0.9}
      shading={0.35}
      glow={0}
      quality={isMobile ? "low" : "high"}
      intro={!isMobile}
      contained={false}
      zIndex={50}
    />
  );
}
