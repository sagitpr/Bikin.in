"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { flushSync } from "react-dom";

export type ThemeMode = "blue" | "white";

export interface ThemeTransitionOrigin {
  x: number;
  y: number;
}

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode, origin?: ThemeTransitionOrigin) => void;
  toggleTheme: (origin?: ThemeTransitionOrigin) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const THEME_STORAGE_KEY = "bikin_theme";

function persistTheme(nextTheme: ThemeMode) {
  document.documentElement.setAttribute("data-theme", nextTheme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch {
    // Ignore storage access errors in restricted browsing modes
  }
  document.cookie = `${THEME_STORAGE_KEY}=${nextTheme}; path=/; max-age=31536000; SameSite=Lax`;
}

function applyThemeWithReveal(
  nextTheme: ThemeMode,
  commitTheme: (t: ThemeMode) => void,
  origin?: ThemeTransitionOrigin
) {
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const doc = document as Document & {
    startViewTransition?: (callback: () => void) => {
      ready: Promise<void>;
    };
  };

  if (
    prefersReducedMotion ||
    !doc.startViewTransition ||
    !origin ||
    document.visibilityState !== "visible"
  ) {
    commitTheme(nextTheme);
    return;
  }

  const endRadius = Math.hypot(
    Math.max(origin.x, window.innerWidth - origin.x),
    Math.max(origin.y, window.innerHeight - origin.y)
  );

  try {
    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        commitTheme(nextTheme);
      });
    });

    transition.ready
      .then(() => {
        if (document.visibilityState !== "visible") return;
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${origin.x}px ${origin.y}px)`,
              `circle(${endRadius}px at ${origin.x}px ${origin.y}px)`,
            ],
          },
          {
            duration: 650,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {
        // Ignore aborted view transitions (e.g. when document becomes hidden)
      });
  } catch {
    commitTheme(nextTheme);
  }
}

export function ThemeProvider({
  initialTheme = "blue",
  children,
}: {
  initialTheme?: ThemeMode;
  children: React.ReactNode;
}) {
  const [theme, setThemeState] = useState<ThemeMode>(initialTheme);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === "white" || stored === "blue") {
        setThemeState(stored);
        document.documentElement.setAttribute("data-theme", stored);
        return;
      }
    } catch {
      // Ignore storage access errors
    }
    const domTheme = document.documentElement.getAttribute("data-theme");
    if (domTheme === "white" || domTheme === "blue") {
      setThemeState(domTheme);
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const commitTheme = useCallback((nextTheme: ThemeMode) => {
    setThemeState(nextTheme);
    persistTheme(nextTheme);
  }, []);

  const setTheme = useCallback(
    (nextTheme: ThemeMode, origin?: ThemeTransitionOrigin) => {
      if (nextTheme === theme) return;
      applyThemeWithReveal(nextTheme, commitTheme, origin);
    },
    [theme, commitTheme]
  );

  const toggleTheme = useCallback(
    (origin?: ThemeTransitionOrigin) => {
      const nextTheme: ThemeMode = theme === "blue" ? "white" : "blue";
      applyThemeWithReveal(nextTheme, commitTheme, origin);
    },
    [theme, commitTheme]
  );

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
