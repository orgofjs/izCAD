import type { DrawingBounds } from "./savedView";

const MIN_FIT_PADDING = 0.12;
export const DEFAULT_VIEWER_OVERLAY_RESERVE = 80;

type Edges = Pick<DOMRect, "top" | "bottom" | "left" | "right">;

/** Pick the larger drawing scale available above or beside the measurement panel. */
export function measurementFit(
  bounds: DrawingBounds, canvas: Edges, panel: Edges, header?: Edges, toolbar?: Edges,
) {
  const margin = 16;
  // Numbered markers sit 11 px above the point and have a 13 px label.
  const top = (header?.bottom ?? canvas.top) + 26;
  const left = canvas.left + margin;
  const horizontal = toolbar && toolbar.right - toolbar.left > toolbar.bottom - toolbar.top;
  const right = (toolbar && !horizontal ? toolbar.left : canvas.right) - margin;
  const bottom = (horizontal ? toolbar.top : canvas.bottom) - margin;
  const width = bounds.maxX - bounds.minX, height = bounds.maxY - bounds.minY;
  let best = null;
  for (const [x, y] of [[right, panel.top - margin], [panel.left - margin, bottom]]) {
    if (x <= left || y <= top) continue;
    const unitsPerPixel = Math.max(width / (x - left), height / (y - top));
    if (!Number.isFinite(unitsPerPixel) || unitsPerPixel <= 0 || (best && unitsPerPixel >= best.unitsPerPixel)) continue;
    // The camera still fills the whole viewport. Offset its center to keep
    // the drawing centered in the unobstructed part of that viewport.
    best = {
      unitsPerPixel,
      width: unitsPerPixel * (canvas.right - canvas.left),
      x: bounds.minX + width / 2 + (canvas.left + canvas.right - left - x) * unitsPerPixel / 2,
      y: bounds.minY + height / 2 - (canvas.top + canvas.bottom - top - y) * unitsPerPixel / 2,
    };
  }
  return best;
}

/** Keep centered drawing bounds inside the header and toolbar's clear area. */
export function fitPaddingForViewport(
  viewportHeight: number,
  overlayReserve = DEFAULT_VIEWER_OVERLAY_RESERVE,
): number {
  if (
    !Number.isFinite(viewportHeight) ||
    viewportHeight <= 0 ||
    !Number.isFinite(overlayReserve) ||
    overlayReserve < 0
  ) {
    return MIN_FIT_PADDING;
  }
  // A very short or temporarily resizing viewport must still produce a finite
  // camera rather than dividing by a zero/negative clear area.
  const clearHeight = Math.max(viewportHeight * 0.2, viewportHeight - 2 * overlayReserve);
  return Math.max(MIN_FIT_PADDING, viewportHeight / clearHeight - 1);
}
