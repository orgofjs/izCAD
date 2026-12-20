import { describe, expect, it } from "vitest";
import { fitPaddingForViewport, measurementFit } from "./viewerLayout";

describe("drawing fit around viewer overlays", () => {
  it.each([
    { width: 360, height: 640, panelLeft: 14, panelTop: 272, layout: "portrait" },
    { width: 640, height: 360, panelLeft: 328, panelTop: 90, layout: "landscape" },
  ])("leaves all four corners selectable in $layout measurement mode", ({ width, height, panelLeft, panelTop, layout }) => {
    const canvas = { left: 0, top: 0, right: width, bottom: height };
    const view = measurementFit(
      { minX: 100, minY: 200, maxX: 3100, maxY: 4200 }, canvas,
      { left: panelLeft, top: panelTop, right: width - 14, bottom: height - 94 },
      { ...canvas, bottom: 70 }, { ...canvas, top: height - 86 },
    )!;
    for (const x of [100, 3100]) for (const y of [200, 4200]) {
      const px = width / 2 + (x - view.x) / view.unitsPerPixel;
      const py = height / 2 - (y - view.y) / view.unitsPerPixel;
      expect(px).toBeGreaterThan(0);
      expect(py).toBeGreaterThanOrEqual(95);
      expect(px).toBeLessThan(layout === "landscape" ? panelLeft : width);
      expect(py).toBeLessThan(layout === "landscape" ? height - 86 : panelTop);
    }
  });

  it("keeps centered bounds clear of the header and toolbar on a phone", () => {
    const height = 800;
    const padding = fitPaddingForViewport(height);
    const drawingHeight = height / (1 + padding);
    expect((height - drawingHeight) / 2).toBeGreaterThanOrEqual(80);
  });

  it("reserves more room on a short landscape viewport and for safe-area insets", () => {
    expect(fitPaddingForViewport(360)).toBeCloseTo(0.8);
    const padding = fitPaddingForViewport(800, 110);
    expect((800 - 800 / (1 + padding)) / 2).toBeCloseTo(110);
  });

  it("retains the original minimum margin on large displays and handles zero-height resize", () => {
    expect(fitPaddingForViewport(2000)).toBe(0.12);
    expect(fitPaddingForViewport(0)).toBe(0.12);
    expect(Number.isFinite(fitPaddingForViewport(100))).toBe(true);
  });
});
