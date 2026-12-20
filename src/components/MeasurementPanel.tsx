import { useI18n } from "../i18n/I18nProvider";
import { CloseIcon } from "./Icons";
import {
  convertMeasurement, MAX_MEASUREMENT_POINTS, measuredAngle, measurementUnits, pathLength, physicalUnits, polygonArea,
  type MeasurementSettings, type MeasurementUnit, type MeasurementUnits,
} from "../viewer/measurementGeometry";

type Props = {
  settings: MeasurementSettings;
  limited: boolean;
  units: MeasurementUnits;
  feedback: string | null;
  onSettings(settings: MeasurementSettings): void;
  onUnits(units: MeasurementUnits): void;
};

const modes = [
  ["distance", "measureDistance", "measurePickDistance"],
  ["path", "measurePath", "measurePickPath"],
  ["area", "measureArea", "measurePickArea"],
  ["angle", "measureAngle", "measurePickAngle"],
  ["object", "measureObject", "measurePickObject"],
] as const;

function formatNumber(value: number, locale: string, decimals = 3): string {
  // Small converted areas (e.g. 1 mm² = 0.000001 m²) must not round to zero.
  const precision = value !== 0 && Math.abs(value) < 1
    ? { maximumSignificantDigits: 4 }
    : { maximumFractionDigits: decimals };
  return new Intl.NumberFormat(locale, precision).format(value);
}

export function MeasurementPanel({ settings, limited, units, feedback, onSettings, onUnits }: Props) {
  const { t, locale } = useI18n();
  const { mode, points, entity } = settings;
  const { source, display } = units;
  const instruction = modes.find(([id]) => id === mode)![2];
  const format = (value: number, area = false) => {
    const converted = convertMeasurement(value, source, display, area);
    if (!Number.isFinite(converted)) return "—";
    const label = display === "drawing" ? t("drawingUnit") : display;
    return `${formatNumber(converted, locale)} ${label}${area ? "²" : ""}`;
  };

  let result = "—";
  let detail: string | undefined;
  let message = feedback ?? t("measure2D");
  if (points.length >= MAX_MEASUREMENT_POINTS) message = t("measurePointLimit");
  if (mode === "angle") {
    const angle = measuredAngle(points);
    if (angle !== null) result = `${formatNumber(angle, locale, 2)}°`;
    else if (points.length === 3) message = t("measureInvalidAngle");
  } else if (mode === "object") {
    if (entity) {
      result = (entity.approximate ? "≈ " : "") + format(entity.length);
      if (entity.area !== undefined) detail = `${t("measureArea")}: ${format(entity.area, true)}`;
    }
  } else if (mode === "area") {
    if (points.length >= 3) {
      result = format(polygonArea(points), true);
      detail = `${t("measurePerimeter")}: ${format(pathLength(points, true))}`;
    }
  } else if (points.length >= 2) {
    result = format(pathLength(points));
  }

  return (
    <section className="measurement-panel" aria-label={t("measure")}>
      <div className="measurement-title"><strong>{t("measure")}</strong><button type="button" className="icon-button" aria-label={t("closeMeasurement")} onClick={() => onSettings({ ...settings, enabled: false })}><CloseIcon /></button></div>
      <div className="measurement-modes">
        {modes.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={mode === id}
            onClick={() => { if (mode !== id) onSettings({ ...settings, mode: id, points: [], entity: null }); }}>
            {t(label)}
          </button>
        ))}
      </div>
      <div className="measurement-result" role="status">
        <strong>{result}</strong>
        {detail && <span>{detail}</span>}
      </div>
      <p className="measurement-instruction">{t(instruction)}</p>
      <div className="measurement-options">
        {mode !== "angle" && <>
          <label>{t("drawingUnitLabel")}
            <select value={source} onChange={(e) => onUnits(measurementUnits(e.target.value as MeasurementUnit, display))}>
              <option value="drawing">{t("unknownUnit")}</option>
              {physicalUnits.map((unit) => <option key={unit} value={unit}>{unit}</option>)}
            </select>
          </label>
          <label>{t("displayUnitLabel")}
            <select disabled={source === "drawing"} value={display} onChange={(e) => onUnits(measurementUnits(source, e.target.value as MeasurementUnit))}>
              {source === "drawing"
                ? <option value="drawing">{t("drawingUnit")}</option>
                : physicalUnits.map((unit) => <option key={unit} value={unit}>{unit}</option>)}
            </select>
          </label>
        </>}
        {mode !== "object" && <label className="measurement-snap"><input type="checkbox" checked={settings.snapping} onChange={(e) => onSettings({ ...settings, snapping: e.target.checked })} />{t("measureSnap")}</label>}
      </div>
      {mode !== "angle" && source === "drawing" && <p className="measurement-hint">{t("measureUnknownUnit")}</p>}
      {limited && <p className="measurement-hint">{t("measureIndexLimited")}</p>}
      <div className="measurement-actions">
        <span className="measurement-feedback" role="status">{message}</span>
        <button type="button" disabled={points.length === 0 && !entity} onClick={() => onSettings({ ...settings, points: points.slice(0, -1), entity: null })}>{t("measureUndo")}</button>
        <button type="button" disabled={points.length === 0 && !entity} onClick={() => onSettings({ ...settings, points: [], entity: null })}>{t("measureClear")}</button>
      </div>
    </section>
  );
}
