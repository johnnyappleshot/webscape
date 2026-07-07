import { useEffect, useState } from "react";

export type MotionMode = "system" | "reduce" | "full";

const storageKey = "webscape-motion-mode";

const readStoredMode = (): MotionMode => {
  if (typeof window === "undefined") {
    return "system";
  }
  const stored = window.localStorage.getItem(storageKey);
  return stored === "reduce" || stored === "full" ? stored : "system";
};

export const useReducedMotion = () => {
  const [motionMode, setMotionMode] = useState<MotionMode>(readStoredMode);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(storageKey, motionMode);
  }, [motionMode]);

  const reducedMotion =
    motionMode === "reduce" || (motionMode === "system" && prefersReducedMotion);

  return {
    motionMode,
    prefersReducedMotion,
    reducedMotion,
    setMotionMode
  };
};
