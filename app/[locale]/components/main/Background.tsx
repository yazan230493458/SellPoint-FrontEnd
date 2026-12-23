"use client";

import React from "react";
import { useTheme } from "next-themes";
import Prism from "@/components/Prism";
import { useHydrated } from "@/lib/use-hydrated";

const PrismComponent = () => {
 const { resolvedTheme } = useTheme();
 const hydrated = useHydrated();
 const lightMode = hydrated && resolvedTheme === "light";

 return (
 <div
 aria-hidden="true"
 className="pointer-events-none fixed z-0 w-full h-dvh overflow-hidden mask-fade-bottom"
 >
 <div
 style={{
 width: "100%",
 height: "100%",
 position: "absolute",
 inset: 0,
 }}
 >
 <Prism
 animationType="rotate"
 timeScale={0.5}
 height={3.5}
 baseWidth={5.5}
 scale={3.6}
 hueShift={4.4}
 colorFrequency={0.35}
 lightMode={lightMode}
 noise={0}
 glow={0.35}
 />
 </div>
 <div className="absolute inset-0 bg-canvas/55" />
 </div>
 );
};

export default PrismComponent;
