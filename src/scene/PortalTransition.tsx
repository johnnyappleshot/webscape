import { useEffect } from "react";

interface PortalTransitionProps {
  label: string;
  onComplete: () => void;
}

export const PortalTransition = ({
  label,
  onComplete
}: PortalTransitionProps) => {
  useEffect(() => {
    const timeout = window.setTimeout(onComplete, 680);
    return () => window.clearTimeout(timeout);
  }, [onComplete]);

  return (
    <div className="portal-transition" aria-live="polite">
      <div className="portal-transition__label">{label}</div>
    </div>
  );
};
