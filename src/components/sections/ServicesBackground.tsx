"use client";

import Antigravity from "@/components/ui/Antigravity";
import { useTheme } from "@/components/providers/ThemeProvider";

export function ServicesBackground() {
  const { theme } = useTheme();
  const isWhite = theme === "white";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <Antigravity
        colors={
          isWhite
            ? ["#64748b", "#94a3b8", "#cbd5e1"]
            : ["#ffffff", "#dbeafe", "#93c5fd"]
        }
        colorMode="flow"
        count={900}
        magnetRadius={18}
        ringRadius={16}
        particleSize={0.42}
        autoAnimate
        clickRipple
        colorSpeed={0.05}
        particleShape="sphere"
        particleVariance={0.3}
        fieldMode="repel"
        fieldStrength={10}
        waveAmplitude={1}
        waveCount={3}
        waveSpeed={0.4}
        rotationSpeed={0}
        pulseSpeed={3}
        depthFactor={0.25}
        ambient={0.22}
        lerpSpeed={0.05}
        clickBurst={false}
        interactive
        intro
        lightMode={false}
        opacity={isWhite ? 0.42 : 0.45}
      />
    </div>
  );
}
