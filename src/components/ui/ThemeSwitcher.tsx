"use client";

import type { MouseEvent } from "react";
import { useTheme } from "@/components/providers/ThemeProvider";

export function ThemeSwitcher() {
  const { theme, toggleTheme } = useTheme();
  const isBlue = theme === "blue";

  function handleToggle(event: MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const origin = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    toggleTheme(origin);
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isBlue ? "Ganti ke tema White" : "Ganti ke tema Blue"}
      title={isBlue ? "Tema: Blue (klik untuk White)" : "Tema: White (klik untuk Blue)"}
      className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-lg cursor-pointer"
      style={{
        backgroundColor: "var(--surface-glass)",
        border: "1px solid var(--surface-border)",
        color: "var(--text-primary)",
      }}
    >
      <span className="relative h-[18px] w-[18px]" aria-hidden="true">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`absolute inset-0 transition-all duration-300 ease-out ${
            isBlue
              ? "opacity-100 scale-100 rotate-0"
              : "opacity-0 scale-50 -rotate-90"
          }`}
        >
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>

        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`absolute inset-0 transition-all duration-300 ease-out ${
            !isBlue
              ? "opacity-100 scale-100 rotate-0"
              : "opacity-0 scale-50 rotate-90"
          }`}
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="m4.93 4.93 1.41 1.41" />
          <path d="m17.66 17.66 1.41 1.41" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m6.34 17.66-1.41 1.41" />
          <path d="m19.07 4.93-1.41 1.41" />
        </svg>
      </span>
    </button>
  );
}
