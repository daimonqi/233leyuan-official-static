// Reference: exp.fiddle.digital's list intro. All copies of one game share
// its reveal rank; the moving slot must never determine its loading state.
// The final values are neutral, preserving the existing Figma geometry.
export const GALLERY_ENTRANCE_DURATION = 3.6;
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
const easeInOutQuart = t => t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;

export function galleryEntrance(elapsed, gameIndex = 0) {
  if (elapsed >= GALLERY_ENTRANCE_DURATION) return { scale:1, travel:0, presence:1, reveal:1, drift:1 };
  const progress = easeInOutQuart(clamp(elapsed / GALLERY_ENTRANCE_DURATION));
  const order = Math.max(0, gameIndex);
  return {
    scale: .5 + .5 * progress,
    travel: -12 * (1 - progress),
    presence: elapsed >= .3 + order * .15 ? 1 : 0,
    reveal: clamp((elapsed - 1.5 - order * .15) / .6),
    // Join the site's existing slow auto-scroll only as the intro settles.
    drift: smooth((elapsed - 3) / .6),
  };
}
