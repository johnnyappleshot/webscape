import manifest from "./manifest.json";
import { validateManifest } from "./loadManifest";

describe("manifest validation", () => {
  it("accepts the checked-in manifest", () => {
    expect(() => validateManifest(manifest)).not.toThrow();
  });

  it("rejects duplicate artifact ids", () => {
    const broken = structuredClone(manifest);
    broken.artifacts[1].id = broken.artifacts[0].id;
    expect(() => validateManifest(broken)).toThrow(/duplicate artifact id/i);
  });

  it("rejects unknown portal targets", () => {
    const broken = structuredClone(manifest);
    const portal = broken.surfaces.find((surface) => surface.primitive === "portal");
    if (!portal) {
      throw new Error("expected a portal in fixture manifest");
    }
    portal.targetTunnel = "missing";
    expect(() => validateManifest(broken)).toThrow(/unknown targetTunnel/i);
  });
});
