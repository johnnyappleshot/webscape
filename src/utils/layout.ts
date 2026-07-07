import type { Vector3Tuple } from "three";

import type { TunnelSurface } from "../content/types";

export interface SurfaceLayout {
  position: Vector3Tuple;
  rotation: [number, number, number];
}

const tunnelHalfWidth = 3.2;
const tunnelHalfHeight = 2.2;

export const getSurfaceLayout = (surface: TunnelSurface): SurfaceLayout => {
  switch (surface.side) {
    case "left":
      return {
        position: [-tunnelHalfWidth, surface.offset, surface.z],
        rotation: [0, Math.PI / 2, 0]
      };
    case "right":
      return {
        position: [tunnelHalfWidth, surface.offset, surface.z],
        rotation: [0, -Math.PI / 2, 0]
      };
    case "top":
      return {
        position: [surface.offset, tunnelHalfHeight, surface.z],
        rotation: [Math.PI / 2, 0, 0]
      };
    case "bottom":
      return {
        position: [surface.offset, -tunnelHalfHeight, surface.z],
        rotation: [-Math.PI / 2, 0, 0]
      };
    case "end":
    default:
      return {
        position: [surface.offset, 0, surface.z],
        rotation: [0, 0, 0]
      };
  }
};

export const tunnelBounds = {
  width: tunnelHalfWidth,
  height: tunnelHalfHeight
};
