import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../i18n/I18nProvider";
import { buildMeasurementGeometry, measurementUnits, type MeasurementSettings } from "../viewer/measurementGeometry";
import { MeasurementPanel } from "./MeasurementPanel";

function render(
  settings: Pick<MeasurementSettings, "mode"> & Partial<MeasurementSettings>,
  units = measurementUnits("mm", "m"),
  locale = "tr",
) {
  vi.stubGlobal("localStorage", { getItem: () => locale });
  return renderToStaticMarkup(
    <I18nProvider>
      <MeasurementPanel
        settings={{ enabled: true, snapping: true, points: [], entity: null, ...settings }}
        units={units} limited={false} feedback={null} onSettings={vi.fn()} onDisplayUnit={vi.fn()}
      />
    </I18nProvider>,
  );
}

const square = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];

describe("measurement panel", () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it("shows a small converted area without rounding it to zero and a linear perimeter", () => {
    const html = render({ mode: "area", points: square });
    expect(html).toContain("0,000001 m²");
    expect(html).toContain("Çevre: 0,004 m");
    expect(render({ mode: "path", points: square })).toContain("0,003 m");
  });

  it("converts the length and area of the same object independently", () => {
    const [entity] = buildMeasurementGeometry({
      entities: [{ type: "LWPOLYLINE", vertices: square, shape: true }],
    }).entities;
    const html = render({ mode: "object", entity }, measurementUnits("ft", "in"), "en");
    expect(html).toContain("48 in");
    expect(html).toContain("Area: 144 in²");
  });

  it("locks the saved drawing unit and allows conversions only in the display selector", () => {
    const settings = { mode: "distance" as const, points: [{ x: 0, y: 0 }, { x: 300, y: 0 }] };
    const html = render(settings, measurementUnits("cm"));
    expect(html).toContain("300 cm");
    expect(html).toMatch(/<select disabled=""><option value="cm" selected="">cm<\/option><\/select>/);
    expect(html.match(/<select>/g)).toHaveLength(1);
    expect(html.match(/value="cm" selected/g)).toHaveLength(2);
    expect(render(settings, measurementUnits("cm", "m"))).toContain("3 m");
  });

  it("only displays raw units while the drawing scale is unknown", () => {
    const html = render({ mode: "distance", points: square.slice(0, 2) }, measurementUnits("drawing", "m"));
    expect(html).toContain("1 birim");
    expect(html.match(/<select [^>]*disabled/g)).toHaveLength(2);
    expect(html).toContain("Dosyanın birimi belirlenemedi");
    expect(html).not.toContain("1 m");
  });

  it("displays angles in degrees without length selectors or scale warnings", () => {
    const html = render({ mode: "angle", points: square.slice(0, 3) }, measurementUnits("drawing"));
    expect(html).toContain("90°");
    expect(html).not.toContain("<select");
    expect(html).not.toContain("measurement-hint");
  });

  it("explains an undefined angle and the point limit", () => {
    expect(render({ mode: "angle", points: [square[0], square[0], square[1]] }))
      .toContain("açının köşesinden farklı");
    expect(render({ mode: "path", points: Array(256).fill(square[0]) }))
      .toContain("Nokta sınırına ulaştınız");
  });
});
