import { Canvas } from "@react-three/fiber";
import { useMemo } from "react";
import { Line, Stars } from "@react-three/drei";

import { getArtifactById } from "../content/loadManifest";
import type { TunnelDefinition, TunnelSurface as TunnelSurfaceRecord } from "../content/types";
import { tunnelBounds } from "../utils/layout";
import { CameraScrollController } from "./CameraScrollController";
import { TunnelSurface } from "./TunnelSurface";

interface TunnelSceneProps {
  tunnel: TunnelDefinition;
  surfaces: TunnelSurfaceRecord[];
  targetZ: number;
  activeSurfaceId: string | null;
  disabled: boolean;
  onAdjustTarget: (delta: number) => void;
  onSelectSurface: (surface: TunnelSurfaceRecord) => void;
  onActiveSurfaceChange: (surfaceId: string | null) => void;
  onWebGLFailure: () => void;
}

const TunnelGuides = ({ tunnel }: { tunnel: TunnelDefinition }) => {
  const lines = useMemo(
    () => [
      [
        [-tunnelBounds.width, tunnelBounds.height, tunnel.maxZ],
        [-tunnelBounds.width, tunnelBounds.height, tunnel.minZ]
      ],
      [
        [tunnelBounds.width, tunnelBounds.height, tunnel.maxZ],
        [tunnelBounds.width, tunnelBounds.height, tunnel.minZ]
      ],
      [
        [-tunnelBounds.width, -tunnelBounds.height, tunnel.maxZ],
        [-tunnelBounds.width, -tunnelBounds.height, tunnel.minZ]
      ],
      [
        [tunnelBounds.width, -tunnelBounds.height, tunnel.maxZ],
        [tunnelBounds.width, -tunnelBounds.height, tunnel.minZ]
      ]
    ],
    [tunnel.maxZ, tunnel.minZ]
  );

  return (
    <>
      {lines.map((points, index) => (
        <Line
          color="#50627f"
          key={index}
          lineWidth={0.8}
          opacity={0.35}
          transparent
          points={points as [number, number, number][]}
        />
      ))}
    </>
  );
};

export const TunnelScene = ({
  tunnel,
  surfaces,
  targetZ,
  activeSurfaceId,
  disabled,
  onAdjustTarget,
  onSelectSurface,
  onActiveSurfaceChange,
  onWebGLFailure
}: TunnelSceneProps) => (
  <Canvas
    camera={{ position: [0, 0, tunnel.entryZ], fov: 54 }}
    dpr={[1, 1.5]}
    gl={{ antialias: true, alpha: true }}
    onCreated={({ gl }) => {
      gl.domElement.addEventListener(
        "webglcontextlost",
        () => {
          onWebGLFailure();
        },
        { once: true }
      );
    }}
  >
    <color attach="background" args={["#05060a"]} />
    <fog attach="fog" args={["#05060a", 8, 24]} />
    <ambientLight intensity={0.85} />
    <pointLight position={[0, 2.4, tunnel.entryZ - 2]} intensity={14} distance={20} />
    <CameraScrollController
      tunnel={tunnel}
      targetZ={targetZ}
      disabled={disabled}
      onAdjustTarget={onAdjustTarget}
    />
    <TunnelGuides tunnel={tunnel} />
    <Stars radius={40} depth={32} count={300} factor={2.4} saturation={0} fade speed={0.35} />
    {surfaces.map((surface) => (
      <TunnelSurface
        key={surface.id}
        surface={surface}
        artifact={surface.artifactId ? getArtifactById(surface.artifactId) : undefined}
        active={activeSurfaceId === surface.id}
        disabled={disabled}
        onSelect={onSelectSurface}
        onActiveChange={onActiveSurfaceChange}
      />
    ))}
  </Canvas>
);
