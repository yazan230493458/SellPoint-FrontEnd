import { create } from "zustand";
import { persist } from "zustand/middleware";
import { persistStorage } from "@/lib/persist-storage";

export type HomeBackground = "prism" | "pillar";

type BackgroundState = {
  background: HomeBackground;
  setBackground: (background: HomeBackground) => void;
};

export const useBackgroundStore = create<BackgroundState>()(
  persist(
    (set) => ({
      background: "prism",
      setBackground: (background) => set({ background }),
    }),
    {
      name: "sellpoint-home-background",
      storage: persistStorage,
    },
  ),
);
