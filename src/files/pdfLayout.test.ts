import { describe, expect, it } from "vitest";
import { MAX_PDF_PIXELS, pdfLayout } from "./pdfLayout";

describe("PDF page layout", () => {
  it("fits a large-format drawing to a narrow display at 100% zoom", () => {
    const page = { width: 20000, height: 10000 };
    const layout = pdfLayout(page, 320, 1, 2);
    expect(layout.scale * page.width).toBeCloseTo(320);
    expect(layout.canvasWidth).toBe(640);
    expect(layout.canvasHeight).toBe(320);
  });

  it("keeps the zoom level while limiting both canvas area and longest side", () => {
    for (const height of [1000, 100000]) {
      const layout = pdfLayout({ width: 1000, height }, 1200, 6, 3);
      expect(layout.scale * 1000).toBeCloseTo(7200);
      expect(layout.canvasWidth * layout.canvasHeight).toBeLessThanOrEqual(MAX_PDF_PIXELS);
      expect(Math.max(layout.canvasWidth, layout.canvasHeight)).toBeLessThanOrEqual(8192);
    }
  });

  it.each([0, -1, NaN, Infinity])("rejects invalid page dimensions (%s)", (dimension) => {
    expect(() => pdfLayout({ width: dimension, height: 100 }, 320, 1, 1)).toThrow("PDF_OPEN_FAILED");
    expect(() => pdfLayout({ width: 100, height: dimension }, 320, 1, 1)).toThrow("PDF_OPEN_FAILED");
  });
});
