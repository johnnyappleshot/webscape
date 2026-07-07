import { Html } from "@react-three/drei";

interface SurfaceLabelProps {
  text: string;
}

export const SurfaceLabel = ({ text }: SurfaceLabelProps) => (
  <Html
    position={[0, 0.88, 0.02]}
    transform
    center
    style={{ pointerEvents: "none" }}
  >
    <span className="surface-label">
      <span className="surface-label__stars" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className="surface-label__text">{text}</span>
    </span>
  </Html>
);
