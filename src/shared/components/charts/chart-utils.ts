import type { FlatSalaryRecord } from '@/lib/data/transforms';
import { getPercentile, formatCurrency } from '@/lib/data/dataUtils';

// ── Histogram ────────────────────────────────────────────────────────────────

const L = 100_000;
const INR_BOUNDS = [0, 20*L, 30*L, 40*L, 50*L, 60*L, 70*L, 80*L, 100*L, 120*L, 150*L, 200*L, Infinity];
const USD_BOUNDS = [0, 100_000, 150_000, 200_000, 250_000, 300_000, 350_000, 400_000, 500_000, Infinity];

export interface BucketPoint {
  label:      string;
  count:      number;
  min:        number;
  max:        number;
  percentage: number;
}

export function buildHistogramBuckets(records: FlatSalaryRecord[]): BucketPoint[] {
  if (records.length === 0) return [];
  const currency = (records[0]?.currency ?? 'INR') as 'INR' | 'USD';
  const bounds   = currency === 'INR' ? INR_BOUNDS : USD_BOUNDS;
  const values   = records.map(r => r.total_compensation);
  const total    = values.length;
  const dataMin  = Math.min(...values);
  const dataMax  = Math.max(...values);
  const out: BucketPoint[] = [];

  for (let i = 0; i < bounds.length - 1; i++) {
    const lo     = bounds[i] as number;
    const hi     = bounds[i + 1] as number;
    const isLast = hi === Infinity;
    if (lo > dataMax || hi <= dataMin) continue;
    const count  = values.filter(v => v >= lo && (isLast ? true : v < hi)).length;
    const label  = isLast
      ? `${formatCurrency(lo, currency)}+`
      : `${formatCurrency(lo, currency)}–${formatCurrency(hi, currency)}`;
    out.push({ label, count, min: lo, max: isLast ? dataMax : hi, percentage: total > 0 ? (count / total) * 100 : 0 });
  }
  return out;
}

// ── Comp breakdown per level ─────────────────────────────────────────────────

export interface LevelBreakdown {
  level:     string;   // e.g. "SDE-1"
  normLevel: string;   // e.g. "L3"
  order:     number;
  base:      number;
  bonus:     number;
  stock:     number;
  total:     number;
  count:     number;
  currency:  string;
}

export function aggregateLevelBreakdown(records: FlatSalaryRecord[]): LevelBreakdown[] {
  const groups = new Map<string, FlatSalaryRecord[]>();
  for (const r of records) {
    const key = `${r.normalised_level}::${r.currency}`;
    const g   = groups.get(key);
    if (g) g.push(r); else groups.set(key, [r]);
  }
  const result: LevelBreakdown[] = [];
  for (const [, group] of groups) {
    const sample = group[0];
    if (!sample) continue;
    result.push({
      level:     sample.level_short_title,
      normLevel: sample.normalised_level,
      order:     sample.level_order,
      base:      getPercentile(group.map(r => r.base_salary),          50),
      bonus:     getPercentile(group.map(r => r.annual_bonus),         50),
      stock:     getPercentile(group.map(r => r.stock_value_annual),   50),
      total:     getPercentile(group.map(r => r.total_compensation),   50),
      count:     group.length,
      currency:  sample.currency,
    });
  }
  return result.sort((a, b) => a.order - b.order);
}

// ── Level progression ────────────────────────────────────────────────────────

export type ProgressionPoint = {
  normLevel:  string;
  levelLabel: string;
  order:      number;
} & Record<string, number | string>;

export function aggregateLevelProgression(
  companySlugs: string[],
  records: FlatSalaryRecord[],
): ProgressionPoint[] {
  const levelMeta = new Map<string, { label: string; order: number }>();
  for (const r of records) {
    if (!levelMeta.has(r.normalised_level)) {
      levelMeta.set(r.normalised_level, { label: r.level_short_title, order: r.level_order });
    }
  }
  const sorted = [...levelMeta.entries()].sort((a, b) => a[1].order - b[1].order);

  return sorted.map(([normLevel, meta]) => {
    const pt: ProgressionPoint = { normLevel, levelLabel: meta.label, order: meta.order };
    for (const slug of companySlugs) {
      const group = records.filter(r => r.company_slug === slug && r.normalised_level === normLevel);
      if (group.length > 0) {
        pt[slug] = getPercentile(group.map(r => r.total_compensation), 50);
      }
    }
    return pt;
  });
}

// ── Location comparison ──────────────────────────────────────────────────────

export interface LocationPoint {
  locationId: string;
  city:       string;
  geo:        string;
  median:     number;
  currency:   string;
  count:      number;
}

export function aggregateLocationComparison(records: FlatSalaryRecord[]): LocationPoint[] {
  const groups = new Map<string, FlatSalaryRecord[]>();
  for (const r of records) {
    const key = `${r.location_id}::${r.currency}`;
    const g   = groups.get(key);
    if (g) g.push(r); else groups.set(key, [r]);
  }
  const result: LocationPoint[] = [];
  for (const [, group] of groups) {
    const sample = group[0];
    if (!sample) continue;
    result.push({
      locationId: sample.location_id,
      city:       sample.city,
      geo:        sample.geo,
      median:     getPercentile(group.map(r => r.total_compensation), 50),
      currency:   sample.currency,
      count:      group.length,
    });
  }
  return result.sort((a, b) => b.median - a.median);
}

// ── Percentile bands (box-plot data) ────────────────────────────────────────

export interface PercentileBandPoint {
  level:      string;
  normLevel:  string;
  order:      number;
  p10:        number;
  p25:        number;
  p50:        number;
  p75:        number;
  p90:        number;
  count:      number;
  currency:   string;
  // Stacked bar segments (bottom → top)
  invisible:  number; // 0 → p10 (transparent base)
  lowerWisk:  number; // p10 → p25
  iqr:        number; // p25 → p75
  upperWisk:  number; // p75 → p90
}

export function aggregatePercentileBands(records: FlatSalaryRecord[]): PercentileBandPoint[] {
  const groups = new Map<string, FlatSalaryRecord[]>();
  for (const r of records) {
    const key = `${r.normalised_level}::${r.currency}`;
    const g   = groups.get(key);
    if (g) g.push(r); else groups.set(key, [r]);
  }
  const result: PercentileBandPoint[] = [];
  for (const [, group] of groups) {
    const sample = group[0];
    if (!sample) continue;
    const vals = group.map(r => r.total_compensation);
    const p10 = getPercentile(vals, 10);
    const p25 = getPercentile(vals, 25);
    const p50 = getPercentile(vals, 50);
    const p75 = getPercentile(vals, 75);
    const p90 = getPercentile(vals, 90);
    result.push({
      level:     sample.level_short_title,
      normLevel: sample.normalised_level,
      order:     sample.level_order,
      p10, p25, p50, p75, p90,
      count:     group.length,
      currency:  sample.currency,
      invisible: p10,
      lowerWisk: p25 - p10,
      iqr:       p75 - p25,
      upperWisk: p90 - p75,
    });
  }
  return result.sort((a, b) => a.order - b.order);
}
