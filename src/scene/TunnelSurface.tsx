import { Edges, Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Group, Mesh } from "three";

import type { ArtifactRecord, TunnelSurface as TunnelSurfaceRecord } from "../content/types";
import { getSurfaceLayout } from "../utils/layout";
import { SurfaceLabel } from "./SurfaceLabel";

interface TunnelSurfaceProps {
  surface: TunnelSurfaceRecord;
  artifact?: ArtifactRecord;
  active: boolean;
  disabled: boolean;
  onSelect: (surface: TunnelSurfaceRecord) => void;
  onActiveChange: (surfaceId: string | null) => void;
}

const paletteByPrimitive = {
  card: "#cfe0ff",
  window: "#dbe9ff",
  tile: "#ece0ff",
  "image-pane": "#d9f3ff",
  "text-slab": "#f1e9ff",
  "video-frame": "#f5ebff",
  portal: "#e4f2ff"
};

const opacityByPrimitive = {
  card: 0.68,
  window: 0.54,
  tile: 0.62,
  "image-pane": 0.6,
  "text-slab": 0.62,
  "video-frame": 0.58,
  portal: 0.72
};

const hashSeed = (input: string) =>
  [...input].reduce((seed, char) => seed + char.charCodeAt(0), 0);

export const TunnelSurface = ({
  surface,
  artifact,
  active,
  disabled,
  onSelect,
  onActiveChange
}: TunnelSurfaceProps) => {
  const layout = getSurfaceLayout(surface);
  const groupRef = useRef<Group>(null);
  const meshRef = useRef<Mesh>(null);
  const driftSeed = useMemo(() => hashSeed(surface.id), [surface.id]);

  useFrame(({ clock }) => {
    if (!groupRef.current) {
      return;
    }
    const t = clock.getElapsedTime() + driftSeed * 0.002;
    const driftX = surface.side === "top" || surface.side === "bottom" ? Math.sin(t * 0.7) * 0.08 : 0;
    const driftY = surface.side === "left" || surface.side === "right" ? Math.cos(t * 0.65) * 0.08 : Math.sin(t * 0.7) * 0.04;
    groupRef.current.position.set(
      layout.position[0] + driftX,
      layout.position[1] + driftY,
      layout.position[2]
    );
    groupRef.current.rotation.set(
      layout.rotation[0],
      layout.rotation[1],
      layout.rotation[2] + Math.sin(t * 0.35) * 0.02
    );
  });

  return (
    <group ref={groupRef} position={layout.position} rotation={layout.rotation}>
      <mesh
        ref={meshRef}
        onPointerEnter={() => onActiveChange(surface.id)}
        onPointerLeave={() => onActiveChange(null)}
      >
        <planeGeometry args={surface.size} />
        <meshStandardMaterial
          color={paletteByPrimitive[surface.primitive]}
          emissive={active ? paletteByPrimitive[surface.primitive] : "#10131b"}
          emissiveIntensity={active ? 0.18 : 0.05}
          transparent
          opacity={opacityByPrimitive[surface.primitive]}
          roughness={0.8}
          metalness={0.08}
        />
        <Edges color={active ? "#ffffff" : "#9db4d1"} threshold={1} />
      </mesh>

      <Html
        transform
        occlude
        position={[0, 0, 0.02]}
        style={{
          width: `${surface.size[0] * 84}px`,
          height: `${surface.size[1] * 84}px`,
          pointerEvents: "auto"
        }}
      >
        <button
          type="button"
          className="surface-hitbox"
          data-surface-id={surface.id}
          disabled={disabled}
          onMouseEnter={() => onActiveChange(surface.id)}
          onMouseLeave={() => onActiveChange(null)}
          onFocus={() => onActiveChange(surface.id)}
          onBlur={() => onActiveChange(null)}
          onClick={() => onSelect(surface)}
          aria-label={
            surface.primitive === "portal"
              ? `${surface.label ?? "Portal"} portal`
              : `${artifact?.title ?? surface.label ?? "Artifact"} artifact`
          }
        >
          <span className="sr-only">
            {artifact?.summary ?? `Open ${surface.targetTunnel ?? surface.label ?? "surface"}`}
          </span>
        </button>
      </Html>

      {active && (surface.label || artifact?.title) ? (
        <SurfaceLabel text={surface.label ?? artifact?.title ?? "Untitled"} />
      ) : null}
    </group>
  );
};
