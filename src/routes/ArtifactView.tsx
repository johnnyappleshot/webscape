import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useOutletContext, useParams } from "react-router-dom";

import type { ShellContextValue } from "../app/Shell";
import { getArtifactById, getArtifactSurface, getPublicAssetPath } from "../content/loadManifest";

const placeholderMessage =
  "This placeholder remains in the manifest so routing, validation, and fallback behavior can be tested before final media is added.";

export const ArtifactView = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { artifactId } = useParams();
  const { manifest } = useOutletContext<ShellContextValue>();
  const artifact = artifactId ? getArtifactById(artifactId) : undefined;
  const surface = artifact ? getArtifactSurface(artifact.id) : undefined;
  const fromTunnel =
    (location.state as { fromTunnel?: string; restoreSurfaceId?: string } | null)?.fromTunnel ??
    surface?.tunnel ??
    manifest.defaultTunnel;
  const [html, setHtml] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        navigate(`/tunnel/${fromTunnel}`, {
          state: { restoreSurfaceId: surface?.id }
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fromTunnel, navigate, surface?.id]);

  useEffect(() => {
    if (!artifact?.contentPath) {
      setHtml("");
      return;
    }
    setLoading(true);
    setError(null);
    fetch(getPublicAssetPath(artifact.contentPath))
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Failed to load ${artifact.contentPath}`);
        }
        return response.text();
      })
      .then((value) => setHtml(value))
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false));
  }, [artifact?.contentPath]);

  if (!artifact) {
    return (
      <section className="artifact">
        <div className="artifact__panel">
          <header className="artifact__header">
            <p className="artifact__kicker">Not found</p>
            <h1 className="artifact__title">Unknown artifact</h1>
            <p className="artifact__summary">
              The requested artifact id does not exist in the current manifest.
            </p>
          </header>
          <div className="artifact__actions">
            <Link className="artifact__return" to={`/tunnel/${manifest.defaultTunnel}`}>
              Return to tunnel
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="artifact">
      <div className="artifact__panel">
        <header className="artifact__header">
          <p className="artifact__kicker">{artifact.kind}</p>
          <h1 className="artifact__title">{artifact.title}</h1>
          <p className="artifact__summary">{artifact.summary}</p>
          <div className="artifact__actions">
            <button
              className="artifact__close"
              type="button"
              onClick={() =>
                navigate(`/tunnel/${fromTunnel}`, {
                  state: { restoreSurfaceId: surface?.id }
                })
              }
            >
              Return to tunnel
            </button>
            <Link className="artifact__return" to="/index">
              Open flat index
            </Link>
          </div>
        </header>

        <div className="artifact__content">
          <p className="artifact__meta">
            Route: #/artifact/{artifact.id}
            {artifact.tags?.length ? ` · ${artifact.tags.join(", ")}` : ""}
          </p>
          <div className="artifact__rendered">
            {(artifact.kind === "page" || artifact.kind === "project") && loading ? (
              <p>Loading artifact text…</p>
            ) : null}
            {(artifact.kind === "page" || artifact.kind === "project") && error ? (
              <p>{error}</p>
            ) : null}
            {(artifact.kind === "page" || artifact.kind === "project") && html ? (
              <div dangerouslySetInnerHTML={{ __html: html }} />
            ) : null}
            {artifact.kind === "image" && artifact.mediaPath ? (
              <img
                src={getPublicAssetPath(artifact.mediaPath)}
                alt={artifact.title}
              />
            ) : null}
            {artifact.kind === "video" ? (
              artifact.placeholder ? (
                <div className="artifact__placeholder">
                  {artifact.posterPath ? (
                    <img
                      src={getPublicAssetPath(artifact.posterPath)}
                      alt={`${artifact.title} placeholder poster`}
                    />
                  ) : null}
                  <p>{placeholderMessage}</p>
                </div>
              ) : artifact.mediaPath ? (
                <video
                  controls
                  poster={artifact.posterPath ? getPublicAssetPath(artifact.posterPath) : undefined}
                  src={getPublicAssetPath(artifact.mediaPath)}
                />
              ) : null
            ) : null}
            {artifact.kind === "audio" ? (
              artifact.placeholder ? (
                <div className="artifact__placeholder">
                  {artifact.posterPath ? (
                    <img
                      src={getPublicAssetPath(artifact.posterPath)}
                      alt={`${artifact.title} placeholder poster`}
                    />
                  ) : null}
                  <p>{placeholderMessage}</p>
                </div>
              ) : artifact.mediaPath ? (
                <audio controls src={getPublicAssetPath(artifact.mediaPath)} />
              ) : null
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
};
