/**
 * Pure, synchronous comparison utilities.
 * No React — safe to call from anywhere.
 */
import type { FlatSalaryRecord } from '@/lib/data/transforms';
import { LEVELS } from '@/lib/data/levels';
import { getPercentile } from '@/lib/data/dataUtils';

/* ── Types ───────────────────────────────────────────────── */

export interface ComparisonEntry {
  id: string;               // "company_slug:normalised_level"
  company_slug: string;
  company_name: string;
  company_tier: string;
  normalised_level: string;
  level_short_title: string;
  level_title: string;
  yoe_min: number;
  yoe_max: number;
  location_id: string;
  city: string;
  currency: 'INR' | 'USD';
  cost_of_living_index: number;
  // Median values across records at modal location
  base_salary: number;
  annual_bonus: number;
  stock_value_annual: number;
  total_compensation: number;
  col_adjusted_tc: number;
  record_count: number;
}

export interface DeltaCell {
  value: number;
  isMax: boolean;
  deltaPercent: number; // 0 for max, negative for others (-12 means -12%)
}

export interface LevelGroup {
  normalised_level: string;
  members: Array<{ company_name: string; short_title: string }>;
}

/* ── Bengaluru CoL baseline ──────────────────────────────── */
const BLR_COL_INDEX = 28;

/* ── Parse ID ────────────────────────────────────────────── */
export function parseComparisonId(id: string): { companySlug: string; normLevel: string } | null {
  const parts = id.split(':');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  return { companySlug: parts[0], normLevel: parts[1] };
}

/* ── Build comparison entries from ID list ───────────────── */
export function buildComparisonEntries(
  ids: string[],
  allRecords: FlatSalaryRecord[],
): ComparisonEntry[] {
  return ids
    .map((id): ComparisonEntry | null => {
      const parsed = parseComparisonId(id);
      if (!parsed) return null;
      const { companySlug, normLevel } = parsed;

      const matching = allRecords.filter(
        (r) => r.company_slug === companySlug && r.normalised_level === normLevel,
      );
      if (matching.length === 0) return null;

      // Pick modal location (most records)
      const locCount = new Map<string, number>();
      for (const r of matching) locCount.set(r.location_id, (locCount.get(r.location_id) ?? 0) + 1);
      const modalLocId = [...locCount.entries()].sort((a, b) => b[1] - a[1])[0]![0];
      const locRecs = matching.filter((r) => r.location_id === modalLocId);

      const sample = locRecs[0]!;

      // Look up LEVELS for yoe bounds
      const levelDef = LEVELS.find(
        (l) => l.company_id === sample.company_id && l.normalised_level === normLevel,
      );

      const tc = getPercentile(locRecs.map((r) => r.total_compensation), 50);

      return {
        id,
        company_slug: sample.company_slug,
        company_name: sample.company_name,
        company_tier: sample.company_tier,
        normalised_level: normLevel,
        level_short_title: sample.level_short_title,
        level_title: sample.level_title,
        yoe_min: levelDef?.yoe_min ?? 0,
        yoe_max: levelDef?.yoe_max ?? 0,
        location_id: modalLocId,
        city: sample.city,
        currency: sample.currency as 'INR' | 'USD',
        cost_of_living_index: sample.cost_of_living_index,
        base_salary: getPercentile(locRecs.map((r) => r.base_salary), 50),
        annual_bonus: getPercentile(locRecs.map((r) => r.annual_bonus), 50),
        stock_value_annual: getPercentile(locRecs.map((r) => r.stock_value_annual), 50),
        total_compensation: tc,
        col_adjusted_tc: Math.round(tc * (BLR_COL_INDEX / sample.cost_of_living_index)),
        record_count: locRecs.length,
      };
    })
    .filter((e): e is ComparisonEntry => e !== null);
}

/* ── Compute delta cells for a numeric row ───────────────── */
export function computeDeltas(values: (number | null)[]): DeltaCell[] {
  const nums = values.filter((v): v is number => v !== null && v > 0);
  if (nums.length === 0) {
    return values.map(() => ({ value: 0, isMax: false, deltaPercent: 0 }));
  }
  const max = Math.max(...nums);
  return values.map((v) => {
    if (v === null || v === 0) return { value: 0, isMax: false, deltaPercent: 0 };
    const isMax = v === max;
    const deltaPercent = max === 0 ? 0 : Math.round(((v - max) / max) * 100);
    return { value: v, isMax, deltaPercent };
  });
}

/* ── Level equivalence groups ────────────────────────────── */
export function buildLevelGroups(entries: ComparisonEntry[]): LevelGroup[] {
  const map = new Map<string, Array<{ company_name: string; short_title: string }>>();
  for (const e of entries) {
    const arr = map.get(e.normalised_level) ?? [];
    arr.push({ company_name: e.company_name, short_title: e.level_short_title });
    map.set(e.normalised_level, arr);
  }
  return [...map.entries()]
    .map(([lvl, members]) => ({ normalised_level: lvl, members }))
    .sort((a, b) => a.normalised_level.localeCompare(b.normalised_level));
}
