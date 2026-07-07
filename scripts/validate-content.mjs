import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const workspaceRoot = process.cwd();
const manifestPath = path.join(workspaceRoot, "src", "content", "manifest.json");
const publicRoot = path.join(workspaceRoot, "public");

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

const artifactIds = new Set();
const artifactSlugs = new Set();
const tunnelIds = new Set();
const surfaceIds = new Set();

let missingPaths = 0;
let badPortals = 0;
const issues = [];

for (const tunnel of manifest.tunnels) {
  if (tunnelIds.has(tunnel.id)) {
    issues.push(`duplicate tunnel id: ${tunnel.id}`);
  }
  tunnelIds.add(tunnel.id);
}

if (!tunnelIds.has(manifest.defaultTunnel)) {
  issues.push(`defaultTunnel references unknown tunnel: ${manifest.defaultTunnel}`);
}

for (const artifact of manifest.artifacts) {
  if (artifactIds.has(artifact.id)) {
    issues.push(`duplicate artifact id: ${artifact.id}`);
  }
  if (artifactSlugs.has(artifact.slug)) {
    issues.push(`duplicate artifact slug: ${artifact.slug}`);
  }
  artifactIds.add(artifact.id);
  artifactSlugs.add(artifact.slug);

  const declaredPath = artifact.contentPath ?? artifact.mediaPath ?? artifact.posterPath;
  if (!artifact.placeholder && !declaredPath) {
    issues.push(`artifact ${artifact.id} is missing contentPath/mediaPath`);
  }
  if (declaredPath) {
    const resolved = path.join(publicRoot, declaredPath);
    if (!fs.existsSync(resolved)) {
      missingPaths += 1;
      issues.push(`artifact ${artifact.id} references missing file ${declaredPath}`);
    }
  }
}

for (const surface of manifest.surfaces) {
  if (surfaceIds.has(surface.id)) {
    issues.push(`duplicate surface id: ${surface.id}`);
  }
  surfaceIds.add(surface.id);
  if (!tunnelIds.has(surface.tunnel)) {
    issues.push(`surface ${surface.id} references unknown tunnel ${surface.tunnel}`);
  }
  if (surface.primitive === "portal") {
    if (!surface.targetTunnel || !tunnelIds.has(surface.targetTunnel)) {
      badPortals += 1;
      issues.push(`portal surface ${surface.id} references unknown targetTunnel`);
    }
  } else if (!surface.artifactId || !artifactIds.has(surface.artifactId)) {
    issues.push(`surface ${surface.id} references unknown artifactId`);
  }
}

if (issues.length > 0) {
  console.error(issues.join("\n"));
  process.exit(1);
}

console.log(
  `Validated ${manifest.tunnels.length} tunnels, ${manifest.surfaces.length} surfaces, ${manifest.artifacts.length} artifacts, ${missingPaths} missing paths, ${badPortals} bad portals`
);
