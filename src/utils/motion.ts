export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const damp = (current: number, target: number, smoothing: number, delta: number) => {
  const lambda = 1 - Math.exp(-smoothing * delta * 60);
  return current + (target - current) * lambda;
};

export const normalizeWheelDelta = (deltaY: number) => clamp(deltaY * 0.012, -1.8, 1.8);

export const normalizeTouchDelta = (deltaY: number) => clamp(deltaY * 0.032, -1.6, 1.6);

export const nudgeStep = 1.6;
