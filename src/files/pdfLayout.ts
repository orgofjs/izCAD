import { AppError } from "../types/drawing";

export const MAX_PDF_PIXELS = 12_000_000;
const MAX_CANVAS_SIDE = 8192;

/** Fit the CSS page first. Only the backing canvas is limited by the pixel budget. */
export function pdfLayout(
  base: { width: number; height: number }, availableWidth: number, zoom: number, devicePixelRatio: number,
) {
  const scale = availableWidth / base.width * zoom;
  const width = base.width * scale;
  const height = base.height * scale;
  if (![scale, width, height, width * height].every((value) => Number.isFinite(value) && value > 0)) {
    throw new AppError("PDF_OPEN_FAILED");
  }
  const pixelRatio = Math.min(
    Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1,
    2, Math.sqrt(MAX_PDF_PIXELS / (width * height)), MAX_CANVAS_SIDE / Math.max(width, height),
  );
  return {
    scale, pixelRatio,
    canvasWidth: Math.max(1, Math.floor(width * pixelRatio)),
    canvasHeight: Math.max(1, Math.floor(height * pixelRatio)),
  };
}
