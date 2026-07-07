import rawManifest from "./manifest.json";
import type {
  ArtifactRecord,
  ManifestSummary,
  SiteManifest,
  TunnelDefinition,
  TunnelSurface
} from "./types";

type ManifestIssue = {
  message: string;
};

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};

const isString = (value: unknown): value is string => typeof value === "string";

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(isString);

const isSize = (value: unknown): value is [number, number] =>
  Array.isArray(value) &&
  value.length === 2 &&
  value.every((entry) => typeof entry === "number" && Number.isFinite(entry));

const pushIssue = (issues: ManifestIssue[], message: string) => {
  issues.push({ message });
};

export const validateManifest = (input: unknown): SiteManifest => {
  const issues: ManifestIssue[] = [];
  const manifest = asRecord(input);
  const defaultTunnel = manifest.defaultTunnel;
  const tunnels = Array.isArray(manifest.tunnels) ? manifest.tunnels : [];
  const artifacts = Array.isArray(manifest.artifacts) ? manifest.artifacts : [];
  const surfaces = Array.isArray(manifest.surfaces) ? manifest.surfaces : [];

  if (!isString(defaultTunnel)) {
    pushIssue(issues, "manifest.defaultTunnel must be a string");
  }

  const typedTunnels: TunnelDefinition[] = tunnels.map((entry, index) => {
    const item = asRecord(entry);
    const typed: TunnelDefinition = {
      id: String(item.id ?? `missing-tunnel-${index}`),
      title: String(item.title ?? "Untitled tunnel"),
      entryZ: Number(item.entryZ ?? 0),
      minZ: Number(item.minZ ?? -20),
      maxZ: Number(item.maxZ ?? 2),
      endLabel: isString(item.endLabel) ? item.endLabel : undefined
    };
    if (!Number.isFinite(typed.entryZ) || !Number.isFinite(typed.minZ) || !Number.isFinite(typed.maxZ)) {
      pushIssue(issues, `tunnel ${typed.id} has invalid z bounds`);
    }
    if (typed.minZ > typed.maxZ) {
      pushIssue(issues, `tunnel ${typed.id} has minZ greater than maxZ`);
    }
    return typed;
  });

  const typedArtifacts: ArtifactRecord[] = artifacts.map((entry, index) => {
    const item = asRecord(entry);
    return {
      id: String(item.id ?? `missing-artifact-${index}`),
      slug: String(item.slug ?? `artifact-${index}`),
      title: String(item.title ?? "Untitled artifact"),
      kind: String(item.kind ?? "page") as ArtifactRecord["kind"],
      summary: String(item.summary ?? ""),
      contentPath: isString(item.contentPath) ? item.contentPath : undefined,
      mediaPath: isString(item.mediaPath) ? item.mediaPath : undefined,
      posterPath: isString(item.posterPath) ? item.posterPath : undefined,
      tags: isStringArray(item.tags) ? item.tags : undefined,
      placeholder: item.placeholder === true
    };
  });

  const typedSurfaces: TunnelSurface[] = surfaces.map((entry, index) => {
    const item = asRecord(entry);
    return {
      id: String(item.id ?? `missing-surface-${index}`),
      tunnel: String(item.tunnel ?? ""),
      side: String(item.side ?? "left") as TunnelSurface["side"],
      z: Number(item.z ?? 0),
      offset: Number(item.offset ?? 0),
      size: isSize(item.size) ? item.size : [1.6, 1],
      primitive: String(item.primitive ?? "card") as TunnelSurface["primitive"],
      artifactId: isString(item.artifactId) ? item.artifactId : undefined,
      targetTunnel: isString(item.targetTunnel) ? item.targetTunnel : undefined,
      label: isString(item.label) ? item.label : undefined
    };
  });

  const tunnelIds = new Set<string>();
  const artifactIds = new Set<string>();
  const artifactSlugs = new Set<string>();
  const surfaceIds = new Set<string>();

  for (const tunnel of typedTunnels) {
    if (tunnelIds.has(tunnel.id)) {
      pushIssue(issues, `duplicate tunnel id: ${tunnel.id}`);
    }
    tunnelIds.add(tunnel.id);
  }

  if (isString(defaultTunnel) && !tunnelIds.has(defaultTunnel)) {
    pushIssue(issues, `defaultTunnel references unknown tunnel: ${defaultTunnel}`);
  }

  for (const artifact of typedArtifacts) {
    if (artifactIds.has(artifact.id)) {
      pushIssue(issues, `duplicate artifact id: ${artifact.id}`);
    }
    if (artifactSlugs.has(artifact.slug)) {
      pushIssue(issues, `duplicate artifact slug: ${artifact.slug}`);
    }
    artifactIds.add(artifact.id);
    artifactSlugs.add(artifact.slug);
    if (!artifact.placeholder && !artifact.contentPath && !artifact.mediaPath) {
      pushIssue(issues, `artifact ${artifact.id} is missing contentPath/mediaPath`);
    }
  }

  const endCounts = new Map<string, number>();

  for (const surface of typedSurfaces) {
    if (surfaceIds.has(surface.id)) {
      pushIssue(issues, `duplicate surface id: ${surface.id}`);
    }
    surfaceIds.add(surface.id);
    if (!tunnelIds.has(surface.tunnel)) {
      pushIssue(issues, `surface ${surface.id} references unknown tunnel ${surface.tunnel}`);
      continue;
    }
    const owningTunnel = typedTunnels.find((entry) => entry.id === surface.tunnel);
    if (owningTunnel && (surface.z < owningTunnel.minZ || surface.z > owningTunnel.maxZ)) {
      pushIssue(issues, `surface ${surface.id} has z outside tunnel bounds`);
    }
    if (surface.primitive === "portal") {
      if (!surface.targetTunnel || !tunnelIds.has(surface.targetTunnel)) {
        pushIssue(issues, `portal surface ${surface.id} references unknown targetTunnel`);
      }
    } else if (!surface.artifactId || !artifactIds.has(surface.artifactId)) {
      pushIssue(issues, `surface ${surface.id} references unknown artifactId`);
    }
    if (surface.side === "end") {
      endCounts.set(surface.tunnel, (endCounts.get(surface.tunnel) ?? 0) + 1);
    }
  }

  for (const [tunnelId, count] of endCounts) {
    if (count > 1) {
      pushIssue(issues, `tunnel ${tunnelId} has more than one end-plane surface`);
    }
  }

  if (issues.length > 0) {
    throw new Error(issues.map((issue) => issue.message).join("\n"));
  }

  return {
    defaultTunnel: defaultTunnel as string,
    tunnels: typedTunnels,
    artifacts: typedArtifacts,
    surfaces: typedSurfaces
  };
};

export const siteManifest = validateManifest(rawManifest);

export const manifestSummary: ManifestSummary = {
  tunnelCount: siteManifest.tunnels.length,
  artifactCount: siteManifest.artifacts.length,
  surfaceCount: siteManifest.surfaces.length
};

export const getTunnelById = (tunnelId: string) =>
  siteManifest.tunnels.find((tunnel) => tunnel.id === tunnelId);

export const getArtifactById = (artifactId: string) =>
  siteManifest.artifacts.find((artifact) => artifact.id === artifactId);

export const getSurfacesForTunnel = (tunnelId: string) =>
  siteManifest.surfaces.filter((surface) => surface.tunnel === tunnelId);

export const getArtifactSurface = (artifactId: string) =>
  siteManifest.surfaces.find((surface) => surface.artifactId === artifactId);

export const getPublicAssetPath = (assetPath: string) =>
  `${import.meta.env.BASE_URL}${assetPath.replace(/^\/+/, "")}`;
