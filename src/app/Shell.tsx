import { Link, Outlet, useLocation } from "react-router-dom";

import { siteManifest } from "../content/loadManifest";
import { useInputMode } from "../hooks/useInputMode";
import { type MotionMode, useReducedMotion } from "../hooks/useReducedMotion";
import { useWebGLAvailability } from "../hooks/useWebGLAvailability";

export interface ShellContextValue {
  motionMode: MotionMode;
  reducedMotion: boolean;
  prefersReducedMotion: boolean;
  setMotionMode: (mode: MotionMode) => void;
  manifest: typeof siteManifest;
  webglAvailable: boolean;
  reportWebGLFailure: () => void;
}

export const Shell = () => {
  const location = useLocation();
  const inputMode = useInputMode();
  const { motionMode, prefersReducedMotion, reducedMotion, setMotionMode } =
    useReducedMotion();
  const { webglAvailable, reportWebGLFailure } = useWebGLAvailability();

  const isTunnelRoute =
    location.pathname === "/" || location.pathname.startsWith("/tunnel/");
  const isScrollable = !isTunnelRoute;

  const context: ShellContextValue = {
    motionMode,
    prefersReducedMotion,
    reducedMotion,
    setMotionMode,
    manifest: siteManifest,
    webglAvailable,
    reportWebGLFailure
  };

  return (
    <div className="shell">
      <header className="shell__header">
        <div className="shell__brand">
          <span className="shell__title">Webscape</span>
          <span className="shell__subtitle">
            tunnel archive with flat fallback access
          </span>
        </div>
        <div className="shell__controls" aria-label="Archive controls">
          <Link to="/index">Index</Link>
          <Link to={`/tunnel/${siteManifest.defaultTunnel}`}>Tunnel</Link>
          <button
            type="button"
            onClick={() =>
              setMotionMode(reducedMotion ? "full" : prefersReducedMotion ? "system" : "reduce")
            }
          >
            {reducedMotion ? "Enable motion" : "Reduce motion"}
          </button>
          <span className="shell__hint">Input: {inputMode}</span>
        </div>
      </header>
      <main
        className={`shell__main ${isScrollable ? "shell__main--scroll" : "shell__main--tunnel"}`}
      >
        <Outlet context={context} />
      </main>
    </div>
  );
};
