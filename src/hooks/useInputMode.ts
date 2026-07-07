import { useEffect, useState } from "react";

export type InputMode = "mouse" | "keyboard" | "touch";

export const useInputMode = () => {
  const [inputMode, setInputMode] = useState<InputMode>("mouse");

  useEffect(() => {
    const onKey = () => setInputMode("keyboard");
    const onPointer = () => setInputMode("mouse");
    const onTouch = () => setInputMode("touch");

    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("touchstart", onTouch, { passive: true });

    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("touchstart", onTouch);
    };
  }, []);

  return inputMode;
};
