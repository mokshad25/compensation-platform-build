/**
 * Three export shapes derived from the normalised seed data.
 *
 * Shape 1 — Normalised: raw entity tables (use for SQL-like joins).
 * Shape 2 — Denormalised: flat joined records (use for table display / CSV export).
 * Shape 3 — Aggregated: percentile bands per company×level (use for charts).
 */
import type { Company, Level, Location, SalaryEntry } from './schemas';
import { COMPANIES, COMPANY_BY_ID } from './companies';
import { LEVELS, LEVEL_BY_ID } from './levels';
import { LOCATIONS, LOCATION_BY_ID } from './locations';
import { SALARY_ENTRIES } from './salaries';

/* ── Shape 1: Normalised ───────────────────────────────────────────── */

export interface NormalisedDataset {
  companies: Company[];
  levels: Level[];
  locations: Location[];
  salaries: SalaryEntry[];
}

export function getNormalisedDataset(): NormalisedDataset {
  return {
    companies: COMPANIES,
    levels:    LEVELS,
    locations: LOCATIONS,
    salaries:  SALARY_ENTRIES,
  };
}

/* ── Shape 2: Denormalised ─────────────────────────────────────────── */

export interface FlatSalaryRecord {
  id: string;
  // Company fields
  company_id: string;
  company_name: string;
  company_slug: string;
  company_tier: string;
  company_industry: string;
  // Level fields
  level_id: string;
  level_title: string;
  level_short_title: string;
  level_order: number;
  normalised_level: string;
  // Location fields
  location_id: string;
  city: string;
  country: string;
  region: string;
  geo: string;
  cost_of_living_index: number;
  // Compensation
  base_salary: number;
  annual_bonus: number;
  stock_value_annual: number;
  total_compensation: number;
  currency: string;
  // Meta
  reported_at: string;
  yoe: number;
  source_label: string;
}

export function getDenormalisedRecords(
  entries: SalaryEntry[] = SALARY_ENTRIES,
): FlatSalaryRecord[] {
  return entries.map((e) => {
    const company  = COMPANY_BY_ID[e.company_id];
    const level    = LEVEL_BY_ID[e.level_id];
    const location = LOCATION_BY_ID[e.location_id];

    if (!company || !level || !location) {
      throw new Error(`Missing relation for entry ${e.id}`);
    }

    return {
      id:                   e.id,
      company_id:           e.company_id,
      company_name:         company.name,
      company_slug:         company.slug,
      company_tier:         company.tier,
      company_industry:     company.industry,
      level_id:             e.level_id,
      level_title:          level.title,
      level_short_title:    level.short_title,
      level_order:          level.order,
      normalised_level:     level.normalised_level,
      location_id:          e.location_id,
      city:                 location.city,
      country:              location.country,
      region:               location.region,
      geo:                  location.geo,
      cost_of_living_index: location.cost_of_living_index,
      base_salary:          e.base_salary,
      annual_bonus:         e.annual_bonus,
      stock_value_annual:   e.stock_value_annual,
      total_compensation:   e.total_compensation,
      currency:             e.currency,
      reported_at:          e.reported_at,
      yoe:                  e.yoe,
      source_label:         e.source_label,
    };
  });
}

/* ── Shape 3: Aggregated ───────────────────────────────────────────── */

export interface PercentileBand {
  p10: number;
  p25: number;
  p50: number;
  p75: number;
  p90: number;
}

export interface LevelAggregate {
  company_id: string;
  level_id: string;
  level_short_title: string;
  normalised_level: string;
  currency: string;
  sample_size: number;
  base: PercentileBand;
  bonus: PercentileBand;
  stock: PercentileBand;
  total: PercentileBand;
  median_yoe: number;
}

/** Compute sorted percentiles for a numeric array */
function percentiles(values: number[]): PercentileBand {
  if (values.length === 0) return { p10: 0, p25: 0, p50: 0, p75: 0, p90: 0 };
  const sorted = [...values].sort((a, b) => a - b);
  const at = (p: number) => {
    const idx = Math.max(0, Math.ceil((p / 100) * sorted.length) - 1);
    return sorted[idx] as number;
  };
  return { p10: at(10), p25: at(25), p50: at(50), p75: at(75), p90: at(90) };
}

export function getAggregatedDataset(
  entries: SalaryEntry[] = SALARY_ENTRIES,
): LevelAggregate[] {
  // Group by company_id + level_id
  const groups = new Map<string, SalaryEntry[]>();
  for (const e of entries) {
    const key = `${e.company_id}::${e.level_id}`;
    const existing = groups.get(key);
    if (existing) {
      existing.push(e);
    } else {
      groups.set(key, [e]);
    }
  }

  const aggregates: LevelAggregate[] = [];

  for (const [key, group] of groups) {
    const [companyId, levelId] = key.split('::') as [string, string];
    const level    = LEVEL_BY_ID[levelId];
    if (!level) continue;

    // Use most common currency in group
    const currencyCount = group.reduce<Record<string, number>>((acc, e) => {
      acc[e.currency] = (acc[e.currency] ?? 0) + 1;
      return acc;
    }, {});
    const currency = Object.entries(currencyCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'INR';

    // Filter to dominant currency for cleaner aggregation
    const filtered = group.filter((e) => e.currency === currency);

    aggregates.push({
      company_id:        companyId,
      level_id:          levelId,
      level_short_title: level.short_title,
      normalised_level:  level.normalised_level,
      currency,
      sample_size:       filtered.length,
      base:              percentiles(filtered.map((e) => e.base_salary)),
      bonus:             percentiles(filtered.map((e) => e.annual_bonus)),
      stock:             percentiles(filtered.map((e) => e.stock_value_annual)),
      total:             percentiles(filtered.map((e) => e.total_compensation)),
      median_yoe:        percentiles(filtered.map((e) => e.yoe)).p50,
    });
  }

  return aggregates;
}
