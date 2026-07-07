import { useEffect, useMemo, useState, useTransition } from "react";
import { useLocation, useNavigate, useOutletContext, useParams } from "react-router-dom";

import { type ShellContextValue } from "../app/Shell";
import { getTunnelById, getSurfacesForTunnel } from "../content/loadManifest";
import { PortalTransition } from "../scene/PortalTransition";
import { TunnelScene } from "../scene/TunnelScene";
import type { TunnelDefinition, TunnelSurface } from "../content/types";
import { focusSurfaceById } from "../utils/focus";
import { clamp, nudgeStep } from "../utils/motion";
import { FallbackIndex } from "./FallbackIndex";

export const TunnelRoute = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { tunnelId } = useParams();
  const { manifest, reducedMotion, motionMode, setMotionMode, webglAvailable, reportWebGLFailure } =
    useOutletContext<ShellContextValue>();
  const [targetZ, setTargetZ] = useState(0);
  const [activeSurfaceId, setActiveSurfaceId] = useState<string | null>(null);
  const [portalTarget, setPortalTarget] = useState<TunnelDefinition | null>(null);
  const [, startTransition] = useTransition();

  const tunnel = getTunnelById(tunnelId ?? manifest.defaultTunnel) ?? manifest.tunnels[0];
  const surfaces = useMemo(() => getSurfacesForTunnel(tunnel.id), [tunnel.id]);
  const shouldUseFallback = reducedMotion || !webglAvailable;

  useEffect(() => {
    setTargetZ(tunnel.entryZ);
  }, [tunnel.entryZ, tunnel.id]);

  useEffect(() => {
    const restoreSurfaceId = (location.state as { restoreSurfaceId?: string } | null)?.restoreSurfaceId;
    if (restoreSurfaceId) {
      focusSurfaceById(restoreSurfaceId);
      navigate(location.pathname + location.search, { replace: true, state: null });
    }
  }, [location.pathname, location.search, location.state, navigate]);

  const clampTarget = (nextValue: number) => clamp(nextValue, tunnel.minZ, tunnel.maxZ);

  const adjustTarget = (delta: number) => {
    setTargetZ((current) => clampTarget(current + delta));
  };

  const activateSurface = (surface: TunnelSurface) => {
    if (surface.primitive === "portal" && surface.targetTunnel) {
      const nextTunnel = getTunnelById(surface.targetTunnel);
      if (!nextTunnel) {
        return;
      }
      if (reducedMotion) {
        navigate(`/tunnel/${nextTunnel.id}`, { replace: true });
        return;
      }
      setPortalTarget(nextTunnel);
      return;
    }
    if (!surface.artifactId) {
      return;
    }
    navigate(`/artifact/${surface.artifactId}`, {
      state: {
        fromTunnel: tunnel.id,
        restoreSurfaceId: surface.id
      }
    });
  };

  const completePortalTransition = () => {
    if (!portalTarget) {
      return;
    }
    const nextId = portalTarget.id;
    setPortalTarget(null);
    startTransition(() => {
      navigate(`/tunnel/${nextId}`, { replace: true });
    });
  };

  if (shouldUseFallback) {
    return (
      <FallbackIndex
        fallbackReason={!webglAvailable ? "webgl" : "motion"}
        onEnterTunnel={() => {
          setMotionMode("full");
          navigate(`/tunnel/${tunnel.id}`);
        }}
      />
    );
  }

  return (
    <div className="scene-shell">
      <TunnelScene
        tunnel={tunnel}
        surfaces={surfaces}
        targetZ={targetZ}
        activeSurfaceId={activeSurfaceId}
        disabled={Boolean(portalTarget)}
        onAdjustTarget={adjustTarget}
        onSelectSurface={activateSurface}
        onActiveSurfaceChange={setActiveSurfaceId}
        onWebGLFailure={reportWebGLFailure}
      />
      <div className="tunnel-ui" aria-label="Tunnel controls">
        <button
          className="tunnel-ui__button"
          type="button"
          onClick={() => adjustTarget(-nudgeStep)}
        >
          Forward
        </button>
        <button
          className="tunnel-ui__button"
          type="button"
          onClick={() => adjustTarget(nudgeStep)}
        >
          Back
        </button>
        <span className="tunnel-ui__readout">
          {tunnel.title} · z {targetZ.toFixed(1)} · {surfaces.length} surfaces · mode {motionMode}
        </span>
      </div>
      {portalTarget ? (
        <PortalTransition
          label={`Entering ${portalTarget.title}`}
          onComplete={completePortalTransition}
        />
      ) : null}
    </div>
  );
};
