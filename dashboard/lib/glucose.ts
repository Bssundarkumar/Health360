export type Reading = { recorded_at: string; glucose_mg_dl: number; trend_arrow: number | null; source: string };
export function inWindow(readings: Reading[], hours: number, end: number): Reading[] {
  const start = end - hours * 3600000;
  return readings.filter(reading => { const time = Date.parse(reading.recorded_at); return time >= start && time <= end; });
}
export function summary(readings: Reading[]) {
  if (!readings.length) return null;
  const values = readings.map(reading => reading.glucose_mg_dl);
  return { average: Math.round(values.reduce((total, value) => total + value, 0) / values.length), min: Math.min(...values), max: Math.max(...values), count: values.length };
}
