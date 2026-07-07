export type SurfaceSide = "left" | "right" | "top" | "bottom" | "end";

export type SurfacePrimitive =
  | "card"
  | "window"
  | "tile"
  | "image-pane"
  | "text-slab"
  | "video-frame"
  | "portal";

export type ArtifactKind = "page" | "image" | "video" | "audio" | "project";

export interface ArtifactRecord {
  id: string;
  slug: string;
  title: string;
  kind: ArtifactKind;
  summary: string;
  contentPath?: string;
  mediaPath?: string;
  posterPath?: string;
  tags?: string[];
  placeholder?: boolean;
}

export interface TunnelDefinition {
  id: string;
  title: string;
  entryZ: number;
  minZ: number;
  maxZ: number;
  endLabel?: string;
}

export interface TunnelSurface {
  id: string;
  tunnel: string;
  side: SurfaceSide;
  z: number;
  offset: number;
  size: [number, number];
  primitive: SurfacePrimitive;
  artifactId?: string;
  targetTunnel?: string;
  label?: string;
}

export interface SiteManifest {
  defaultTunnel: string;
  tunnels: TunnelDefinition[];
  artifacts: ArtifactRecord[];
  surfaces: TunnelSurface[];
}

export interface ManifestSummary {
  tunnelCount: number;
  artifactCount: number;
  surfaceCount: number;
}
