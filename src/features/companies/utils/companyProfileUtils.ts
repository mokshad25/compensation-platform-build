/**
 * Pure data utilities for the Company Profile page.
 * No React. Safe to call from Server Components or workers.
 */
import type { FlatSalaryRecord } from '@/lib/data/transforms';
import { LEVELS } from '@/lib/data/levels';
import { getPercentile } from '@/lib/data/dataUtils';

/* ── Types ─────────────────────────────────────────────── */

export interface SummaryMetrics {
  medianTc: number;
  levelCount: number;
  reportCount: number;
  topLocation: string;
  currency: 'INR' | 'USD';
}

export interface LevelPercentiles {
  normalised_level: string;
  level_short_title: string;
  level_title: string;
  currency: 'INR' | 'USD';
  count: number;
  base_median: number;
  bonus_median: number;
  stock_median: number;
  tc_p10: number;
  tc_p25: number;
  tc_median: number;
  tc_p75: number;
  tc_p90: number;
}

export interface LocationBreakdown {
  location_id: string;
  city: string;
  count: number;
  tc_median: number;
  tc_delta_pct: number;  // % above/below company median
  currency: 'INR' | 'USD';
}

export interface LevelStructureEntry {
  normalised_level: string;
  short_title: string;
  title: string;
  order: number;
  yoe_min: number;
  yoe_max: number;
  tc_median: number;
  currency: 'INR' | 'USD';
  count: number;
}

/* ── Dominant currency ─────────────────────────────────── */
function modalCurrency(records: FlatSalaryRecord[]): 'INR' | 'USD' {
  const inr = records.filter((r) => r.currency === 'INR').length;
  return inr >= records.length / 2 ? 'INR' : 'USD';
}

/* ── Summary metrics ───────────────────────────────────── */
export function buildSummaryMetrics(records: FlatSalaryRecord[]): SummaryMetrics {
  const currency = modalCurrency(records);
  const filtered = records.filter((r) => r.currency === currency);

  const locCounts = new Map<string, number>();
  for (const r of filtered) locCounts.set(r.city, (locCounts.get(r.city) ?? 0) + 1);
  const topLocation = [...locCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';

  return {
    medianTc:    getPercentile(filtered.map((r) => r.total_compensation), 50),
    levelCount:  new Set(filtered.map((r) => r.normalised_level)).size,
    reportCount: records.length,
    topLocation,
    currency,
  };
}

/* ── Level percentiles ─────────────────────────────────── */
export function buildLevelPercentiles(
  records: FlatSalaryRecord[],
): LevelPercentiles[] {
  const currency = modalCurrency(records);
  const filtered = records.filter((r) => r.currency === currency);

  const groups = new Map<string, FlatSalaryRecord[]>();
  for (const r of filtered) {
    const g = groups.get(r.normalised_level) ?? [];
    g.push(r);
    groups.set(r.normalised_level, g);
  }

  return [...groups.entries()]
    .map(([lvl, group]) => {
      const sample = group[0]!;
      const tcs = group.map((r) => r.total_compensation);
      return {
        normalised_level:  lvl,
        level_short_title: sample.level_short_title,
        level_title:       sample.level_title,
        currency,
        count:             group.length,
        base_median:       getPercentile(group.map((r) => r.base_salary), 50),
        bonus_median:      getPercentile(group.map((r) => r.annual_bonus), 50),
        stock_median:      getPercentile(group.map((r) => r.stock_value_annual), 50),
        tc_p10:            getPercentile(tcs, 10),
        tc_p25:            getPercentile(tcs, 25),
        tc_median:         getPercentile(tcs, 50),
        tc_p75:            getPercentile(tcs, 75),
        tc_p90:            getPercentile(tcs, 90),
      };
    })
    .sort((a, b) => {
      const num = (l: string) => parseInt(l.replace(/\D/g, ''), 10) || 0;
      return num(a.normalised_level) - num(b.normalised_level);
    });
}

/* ── Location breakdown ────────────────────────────────── */
export function buildLocationBreakdown(
  records: FlatSalaryRecord[],
  companyMedianTc: number,
): LocationBreakdown[] {
  const currency = modalCurrency(records);
  const filtered = records.filter((r) => r.currency === currency);

  const groups = new Map<string, FlatSalaryRecord[]>();
  for (const r of filtered) {
    const g = groups.get(r.location_id) ?? [];
    g.push(r);
    groups.set(r.location_id, g);
  }

  return [...groups.entries()]
    .map(([locId, group]) => {
      const sample = group[0]!;
      const tc = getPercentile(group.map((r) => r.total_compensation), 50);
      const delta = companyMedianTc > 0 ? Math.round(((tc - companyMedianTc) / companyMedianTc) * 100) : 0;
      return {
        location_id:  locId,
        city:         sample.city,
        count:        group.length,
        tc_median:    tc,
        tc_delta_pct: delta,
        currency,
      };
    })
    .sort((a, b) => b.count - a.count);
}

/* ── Level structure ───────────────────────────────────── */
export function buildLevelStructure(
  companyId: string,
  records: FlatSalaryRecord[],
): LevelStructureEntry[] {
  const currency = modalCurrency(records);
  const filtered = records.filter((r) => r.currency === currency);

  const companyLevels = LEVELS
    .filter((l) => l.company_id === companyId)
    .sort((a, b) => a.order - b.order);

  return companyLevels.map((level) => {
    const lvlRecords = filtered.filter((r) => r.normalised_level === level.normalised_level);
    return {
      normalised_level: level.normalised_level,
      short_title:      level.short_title,
      title:            level.title,
      order:            level.order,
      yoe_min:          level.yoe_min,
      yoe_max:          level.yoe_max,
      tc_median:        getPercentile(lvlRecords.map((r) => r.total_compensation), 50),
      currency,
      count:            lvlRecords.length,
    };
  });
}

/* ── Recent reports ────────────────────────────────────── */
export function getRecentReports(records: FlatSalaryRecord[], n = 10): FlatSalaryRecord[] {
  return [...records]
    .sort((a, b) => new Date(b.reported_at).getTime() - new Date(a.reported_at).getTime())
    .slice(0, n);
}
