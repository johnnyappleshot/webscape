const surfaceSelector = (surfaceId: string) => `[data-surface-id="${surfaceId}"]`;

export const focusSurfaceById = (surfaceId?: string) => {
  if (!surfaceId) {
    return;
  }
  window.requestAnimationFrame(() => {
    const target = document.querySelector<HTMLElement>(surfaceSelector(surfaceId));
    target?.focus();
  });
};
