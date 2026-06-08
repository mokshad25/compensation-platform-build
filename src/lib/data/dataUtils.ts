/**
 * Pure utility functions for filtering, sorting, paginating, and aggregating
 * salary data. All functions are side-effect free and tree-shakeable.
 *
 * These operate on FlatSalaryRecord (denormalised) for simpler consumer code.
 * For raw SalaryEntry operations, import directly from ./transforms.
 */
import type { FlatSalaryRecord, LevelAggregate, PercentileBand } from './transforms';

/* ── Types ─────────────────────────────────────────────────────────── */

export type SortableField = keyof Pick<
  FlatSalaryRecord,
  | 'total_compensation'
  | 'base_salary'
  | 'stock_value_annual'
  | 'annual_bonus'
  | 'yoe'
  | 'reported_at'
  | 'company_name'
  | 'level_order'
>;

export interface FilterOptions {
  companies?:   string[];   // company slugs
  levels?:      string[];   // normalised_level e.g. 'L3', 'L4'
  locations?:   string[];   // location_id e.g. 'blr', 'sfo'
  geos?:        string[];   // 'india' | 'us' | 'remote_india'
  currencies?:  string[];   // 'INR' | 'USD'
  yoeMin?:      number;
  yoeMax?:      number;
  tcMin?:       number;
  tcMax?:       number;
  query?:       string;     // fuzzy text match on company/level/city
}

export interface PaginationResult<T> {
  data:       T[];
  total:      number;
  page:       number;
  pageSize:   number;
  totalPages: number;
  hasNext:    boolean;
  hasPrev:    boolean;
}

/* ── filterEntries ──────────────────────────────────────────────────── */

/**
 * Apply multi-dimensional filters to a flat record set.
 * All filter conditions are AND-combined; within an array field they are OR-combined.
 */
export function filterEntries(
  entries: FlatSalaryRecord[],
  filters: FilterOptions,
): FlatSalaryRecord[] {
  const {
    companies, levels, locations, geos, currencies,
    yoeMin, yoeMax, tcMin, tcMax, query,
  } = filters;

  const q = query?.toLowerCase().trim();

  return entries.filter((e) => {
    if (companies?.length   && !companies.includes(e.company_slug))     return false;
    if (levels?.length      && !levels.includes(e.normalised_level))    return false;
    if (locations?.length   && !locations.includes(e.location_id))      return false;
    if (geos?.length        && !geos.includes(e.geo))                   return false;
    if (currencies?.length  && !currencies.includes(e.currency))        return false;
    if (yoeMin !== undefined && e.yoe < yoeMin)                         return false;
    if (yoeMax !== undefined && e.yoe > yoeMax)                         return false;
    if (tcMin  !== undefined && e.total_compensation < tcMin)           return false;
    if (tcMax  !== undefined && e.total_compensation > tcMax)           return false;
    if (q) {
      const haystack = `${e.company_name} ${e.level_title} ${e.city} ${e.region}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

/* ── sortEntries ────────────────────────────────────────────────────── */

export function sortEntries(
  entries: FlatSalaryRecord[],
  key: SortableField,
  direction: 'asc' | 'desc' = 'desc',
): FlatSalaryRecord[] {
  return [...entries].sort((a, b) => {
    const av = a[key];
    const bv = b[key];
    let cmp: number;
    if (typeof av === 'string' && typeof bv === 'string') {
      cmp = av.localeCompare(bv);
    } else if (typeof av === 'number' && typeof bv === 'number') {
      cmp = av - bv;
    } else {
      cmp = String(av).localeCompare(String(bv));
    }
    return direction === 'asc' ? cmp : -cmp;
  });
}

/* ── paginateEntries ────────────────────────────────────────────────── */

export function paginateEntries<T>(
  entries: T[],
  page: number,
  pageSize: number,
): PaginationResult<T> {
  const total      = entries.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const clampedPage = Math.min(Math.max(1, page), totalPages);
  const start       = (clampedPage - 1) * pageSize;
  const end         = Math.min(start + pageSize, total);

  return {
    data:       entries.slice(start, end),
    total,
    page:       clampedPage,
    pageSize,
    totalPages,
    hasNext:    clampedPage < totalPages,
    hasPrev:    clampedPage > 1,
  };
}

/* ── aggregateByLevel ───────────────────────────────────────────────── */

/**
 * Compute summary statistics grouped by normalised_level for a filtered set.
 * Useful for the percentile visualiser on the Company Profile page.
 */
export interface LevelSummary {
  normalised_level: string;
  level_short_title: string;
  currency: string;
  count: number;
  base_median: number;
  bonus_median: number;
  stock_median: number;
  tc_median: number;
  tc_p25: number;
  tc_p75: number;
}

export function aggregateByLevel(records: FlatSalaryRecord[]): LevelSummary[] {
  const groups = new Map<string, FlatSalaryRecord[]>();

  for (const r of records) {
    const key = `${r.normalised_level}::${r.currency}`;
    const g = groups.get(key);
    if (g) g.push(r); else groups.set(key, [r]);
  }

  const summaries: LevelSummary[] = [];

  for (const [key, group] of groups) {
    const [normLevel] = key.split('::') as [string, string];
    const sample     = group[0]!;

    summaries.push({
      normalised_level:  normLevel,
      level_short_title: sample.level_short_title,
      currency:          sample.currency,
      count:             group.length,
      base_median:       getPercentile(group.map((r) => r.base_salary), 50),
      bonus_median:      getPercentile(group.map((r) => r.annual_bonus), 50),
      stock_median:      getPercentile(group.map((r) => r.stock_value_annual), 50),
      tc_median:         getPercentile(group.map((r) => r.total_compensation), 50),
      tc_p25:            getPercentile(group.map((r) => r.total_compensation), 25),
      tc_p75:            getPercentile(group.map((r) => r.total_compensation), 75),
    });
  }

  // Sort by canonical level number
  return summaries.sort((a, b) => {
    const toNum = (l: string) => parseInt(l.replace(/\D/g, ''), 10) || 0;
    return toNum(a.normalised_level) - toNum(b.normalised_level);
  });
}

/* ── getPercentile / getPercentiles ─────────────────────────────────── */

/**
 * Return the value at percentile `p` (0–100) from an unsorted array.
 * Uses nearest-rank method.
 */
export function getPercentile(values: number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx    = Math.max(0, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[idx] as number;
}

/**
 * Return a PercentileBand for a set of values.
 * Convenience wrapper around getPercentile for charts.
 */
export function getPercentiles(values: number[]): PercentileBand {
  return {
    p10: getPercentile(values, 10),
    p25: getPercentile(values, 25),
    p50: getPercentile(values, 50),
    p75: getPercentile(values, 75),
    p90: getPercentile(values, 90),
  };
}

/* ── formatCurrency ─────────────────────────────────────────────────── */

/** Format a raw numeric compensation value for display */
export function formatCurrency(
  amount: number,
  currency: 'INR' | 'USD',
  compact = true,
): string {
  if (currency === 'INR') {
    const lpa = amount / 100_000;
    return compact
      ? `₹${lpa >= 100 ? `${(lpa / 100).toFixed(1)}Cr` : `${Math.round(lpa)}L`}`
      : `₹${amount.toLocaleString('en-IN')}`;
  }
  // USD
  return compact
    ? `$${amount >= 1_000_000 ? `${(amount / 1_000_000).toFixed(1)}M` : `${Math.round(amount / 1000)}K`}`
    : `$${amount.toLocaleString('en-US')}`;
}

/* ── getTotalCompBuckets ────────────────────────────────────────────── */

/** Build a histogram of TC values with `numBuckets` equal-width bins */
export function getTotalCompBuckets(
  records: FlatSalaryRecord[],
  numBuckets = 10,
): { label: string; count: number; min: number; max: number }[] {
  if (records.length === 0) return [];
  const values = records.map((r) => r.total_compensation);
  const min    = Math.min(...values);
  const max    = Math.max(...values);
  const width  = (max - min) / numBuckets || 1;
  const currency = records[0]?.currency ?? 'INR';

  return Array.from({ length: numBuckets }, (_, i) => {
    const lo    = min + i * width;
    const hi    = lo + width;
    const count = values.filter((v) => v >= lo && (i === numBuckets - 1 ? v <= hi : v < hi)).length;
    return {
      label: `${formatCurrency(lo, currency as 'INR' | 'USD')}–${formatCurrency(hi, currency as 'INR' | 'USD')}`,
      count,
      min: lo,
      max: hi,
    };
  });
}

/* ── getCompanyComparison ───────────────────────────────────────────── */

/**
 * Given a list of company slugs and a normalised level, return median TC
 * per company for that level — feeds the comparison matrix.
 */
export function getCompanyComparison(
  records: FlatSalaryRecord[],
  companySlugs: string[],
  normalisedLevel: string,
): { company_slug: string; company_name: string; tc_median: number; currency: string; count: number }[] {
  return companySlugs.map((slug) => {
    const group = records.filter(
      (r) => r.company_slug === slug && r.normalised_level === normalisedLevel,
    );
    const currency = group[0]?.currency ?? 'INR';
    return {
      company_slug: slug,
      company_name: group[0]?.company_name ?? slug,
      tc_median:    getPercentile(group.map((r) => r.total_compensation), 50),
      currency,
      count:        group.length,
    };
  });
}

/* ── Re-export aggregate types ──────────────────────────────────────── */

export type { LevelAggregate, PercentileBand };
