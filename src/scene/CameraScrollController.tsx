import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useEffectEvent, useRef } from "react";

import type { TunnelDefinition } from "../content/types";
import { damp, normalizeTouchDelta, normalizeWheelDelta, nudgeStep } from "../utils/motion";

interface CameraScrollControllerProps {
  tunnel: TunnelDefinition;
  targetZ: number;
  disabled: boolean;
  onAdjustTarget: (delta: number) => void;
}

export const CameraScrollController = ({
  tunnel,
  targetZ,
  disabled,
  onAdjustTarget
}: CameraScrollControllerProps) => {
  const touchY = useRef<number | null>(null);
  const { camera } = useThree();

  const applyDelta = useEffectEvent((delta: number) => {
    if (!disabled) {
      onAdjustTarget(delta);
    }
  });

  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      if (disabled) {
        return;
      }
      event.preventDefault();
      applyDelta(-normalizeWheelDelta(event.deltaY));
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (disabled) {
        return;
      }
      if (["ArrowUp", "PageUp", "w", "W"].includes(event.key)) {
        event.preventDefault();
        applyDelta(-nudgeStep);
      }
      if (["ArrowDown", "PageDown", "s", "S"].includes(event.key)) {
        event.preventDefault();
        applyDelta(nudgeStep);
      }
    };

    const onTouchStart = (event: TouchEvent) => {
      touchY.current = event.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (event: TouchEvent) => {
      if (disabled || touchY.current === null) {
        return;
      }
      const nextY = event.touches[0]?.clientY ?? touchY.current;
      const delta = touchY.current - nextY;
      touchY.current = nextY;
      event.preventDefault();
      applyDelta(normalizeTouchDelta(delta));
    };

    const onTouchEnd = () => {
      touchY.current = null;
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [applyDelta, disabled]);

  useEffect(() => {
    camera.position.z = tunnel.entryZ;
  }, [camera, tunnel.entryZ]);

  useFrame((_, delta) => {
    camera.position.z = damp(camera.position.z, targetZ, disabled ? 18 : 12, delta);
    camera.position.x = damp(camera.position.x, 0, 10, delta);
    camera.position.y = damp(camera.position.y, 0, 10, delta);
    camera.lookAt(0, 0, camera.position.z - 8);
  });

  return null;
};
