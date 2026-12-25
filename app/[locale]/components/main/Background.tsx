"use client";

import React from "react";
import { useTheme } from "next-themes";
import LightPillar from "@/components/LightPillar";
import { useHydrated } from "@/lib/use-hydrated";

const Background = () => {
  const { resolvedTheme } = useTheme();
  const hydrated = useHydrated();
  const lightMode = hydrated && resolvedTheme === "light";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-dvh w-full overflow-hidden"
    >
      <div className="absolute inset-0 h-full w-full">
        <LightPillar
          topColor="#7C3AED"
          bottomColor="#A78BFA"
          intensity={0.72}
          rotationSpeed={0.28}
          interactive={false}
          glowAmount={0.005}
          pillarWidth={3}
          pillarHeight={0.4}
          noiseIntensity={0.28}
          mixBlendMode="screen"
          pillarRotation={0}
          quality="medium"
          lightMode={lightMode}
          className="pointer-events-none h-full w-full"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-canvas/45" />
    </div>
  );
};

export default Background;
