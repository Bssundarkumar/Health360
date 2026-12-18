export type Reading = { recorded_at: string; glucose_mg_dl: number; trend_arrow: number | null; source: string };
export function inWindow(readings: Reading[], hours: number, end: number): Reading[] {
  const start = end - hours * 3600000;
  return readings.filter(reading => { const time = Date.parse(reading.recorded_at); return time >= start && time <= end; });
}
export function summary(readings: Reading[]) {
  if (!readings.length) return null;
  let total = 0, min = Infinity, max = -Infinity;
  for (const reading of readings) { const value = reading.glucose_mg_dl; total += value; min = Math.min(min, value); max = Math.max(max, value); }
  return { average: Math.round(total / readings.length), min, max, count: readings.length };
}
// recorded_at is unique in the existing glucose table. Cursor pagination avoids offset shifts as new readings arrive.
export async function readAllPages(fetchPage: (before: string | null) => Promise<Reading[]>, isCancelled: () => boolean): Promise<Reading[]> {
  const rows: Reading[] = [];
  let before: string | null = null;
  while (!isCancelled()) {
    const page = await fetchPage(before);
    if (isCancelled()) return [];
    if (!page.length) return rows;
    const next: string = page[page.length - 1].recorded_at;
    if (!next || (before !== null && Date.parse(next) >= Date.parse(before))) throw new Error('Invalid pagination cursor');
    rows.push(...page);
    before = next;
  }
  return [];
}
