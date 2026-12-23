"use client";

import type { ReactNode } from "react";
import ClickSpark from "@/components/ui/ClickSpark";
import { useTheme } from "@/components/providers/ThemeProvider";

export function ThemeClickSpark({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  const isWhite = theme === "white";

  return (
    <ClickSpark
      sparkColor={
        isWhite
          ? ["#0a56b8", "#3b82f6", "#0f172a"]
          : ["#ffffff", "#bae6fd", "#e6a972"]
      }
      shape="line"
      sparkCount={8}
      sparkSize={14}
      sparkRadius={30}
      duration={500}
      layer="front"
    >
      {children}
    </ClickSpark>
  );
}
