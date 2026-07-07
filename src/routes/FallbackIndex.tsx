import { Link, useNavigate, useOutletContext } from "react-router-dom";

import type { ShellContextValue } from "../app/Shell";
import { getArtifactById } from "../content/loadManifest";

interface FallbackIndexProps {
  fallbackReason?: "motion" | "webgl";
  onEnterTunnel?: () => void;
}

export const FallbackIndex = ({
  fallbackReason,
  onEnterTunnel
}: FallbackIndexProps) => {
  const navigate = useNavigate();
  const { manifest, motionMode, setMotionMode } =
    useOutletContext<ShellContextValue>();

  return (
    <section className="index">
      <div className="index__panel">
        <header className="index__header">
          <p className="index__kicker">Flat index</p>
          <h1 className="index__title">All content stays reachable without 3D.</h1>
          <p className="index__summary">
            This view uses the same manifest as the tunnel. It is the default path
            for reduced motion and the recovery path for WebGL failures.
          </p>
          <div className="index__actions">
            {fallbackReason ? (
              <span className="index__meta">
                Active because of {fallbackReason === "motion" ? "reduced motion" : "WebGL fallback"}.
              </span>
            ) : null}
            <Link className="index__link" to={`/tunnel/${manifest.defaultTunnel}`}>
              Default tunnel route
            </Link>
            <button
              className="index__enter-button"
              type="button"
              onClick={() => {
                setMotionMode("full");
                if (onEnterTunnel) {
                  onEnterTunnel();
                  return;
                }
                navigate(`/tunnel/${manifest.defaultTunnel}`);
              }}
            >
              Enter tunnel anyway
            </button>
            {motionMode === "full" ? (
              <button
                className="index__enter-button"
                type="button"
                onClick={() => setMotionMode("reduce")}
              >
                Return to reduced motion
              </button>
            ) : null}
          </div>
        </header>

        <div className="index__tunnel-list">
          {manifest.tunnels.map((tunnel) => {
            const surfaces = manifest.surfaces.filter((surface) => surface.tunnel === tunnel.id);
            return (
              <section className="index__group" key={tunnel.id}>
                <h2 className="index__group-title">{tunnel.title}</h2>
                <div className="index__items">
                  {surfaces.map((surface) => {
                    if (surface.primitive === "portal") {
                      return (
                        <article className="index__item" key={surface.id}>
                          <h3>{surface.label ?? "Portal"}</h3>
                          <p>{surface.targetTunnel ? `Portal to ${surface.targetTunnel}` : "Broken portal target"}</p>
                          {surface.targetTunnel ? (
                            <Link className="index__link" to={`/tunnel/${surface.targetTunnel}`}>
                              Open tunnel
                            </Link>
                          ) : null}
                        </article>
                      );
                    }
                    const artifact = surface.artifactId
                      ? getArtifactById(surface.artifactId)
                      : undefined;
                    return (
                      <article className="index__item" key={surface.id}>
                        <h3>{artifact?.title ?? surface.label ?? "Artifact"}</h3>
                        <p>{artifact?.summary ?? "Missing artifact record."}</p>
                        <p className="index__meta">
                          {surface.side} wall · z {surface.z}
                        </p>
                        {artifact ? (
                          <Link className="index__link" to={`/artifact/${artifact.id}`}>
                            Open artifact
                          </Link>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </section>
  );
};
