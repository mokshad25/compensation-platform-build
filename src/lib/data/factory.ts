/**
 * Deterministic factory for generating realistic salary entries.
 *
 * Uses a Linear Congruential Generator (LCG) seeded per template so
 * generated data is stable across runs (no random fluctuation in tests/SSR).
 */
import type { SalaryEntry, SourceLabel } from './schemas';

/* ── LCG seeded RNG ─────────────────────────────────────────────────── */

function makeLCG(seed: number) {
  let s = seed >>> 0;
  return function next(): number {
    s = Math.imul(s, 1664525) + 1013904223;
    return (s >>> 0) / 0xffffffff;
  };
}

/** Vary a value by ±`pctHalf` (e.g. 0.15 = ±15%) */
function jitter(base: number, pctHalf: number, rng: () => number): number {
  const factor = 1 + (rng() - 0.5) * 2 * pctHalf;
  return Math.round(base * factor);
}

/** Pick a random element from an array */
function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)] as T;
}

/** Random ISO date in [2023-01-01, 2025-12-31] */
function randomDate(rng: () => number): string {
  const start = new Date('2023-01-01').getTime();
  const end   = new Date('2025-12-31').getTime();
  const d = new Date(start + rng() * (end - start));
  return d.toISOString().slice(0, 10);
}

/* ── Entry template ─────────────────────────────────────────────────── */

export interface EntryTemplate {
  companyId: string;
  levelId: string;
  /** One or more location IDs; entries will be spread across them */
  locationIds: string[];
  /** Base salary range [min, max] in local currency */
  baseRange: [number, number];
  /** Annual bonus as fraction of base [min, max] e.g. [0.10, 0.20] */
  bonusFrac: [number, number];
  /** Annual stock value [min, max] in local currency */
  stockRange: [number, number];
  currency: 'INR' | 'USD';
  /** YoE range to scatter across */
  yoeRange: [number, number];
  /** Number of entries to generate */
  count: number;
}

const SOURCE_LABELS: SourceLabel[] = ['Verified Offer', 'Self-Reported', 'Blind', 'LinkedIn DM', 'Anonymous'];
const SOURCE_WEIGHTS = [0.30, 0.35, 0.15, 0.10, 0.10]; // probability distribution

function pickSource(rng: () => number): SourceLabel {
  const r = rng();
  let cumulative = 0;
  for (let i = 0; i < SOURCE_WEIGHTS.length; i++) {
    cumulative += SOURCE_WEIGHTS[i] as number;
    if (r < cumulative) return SOURCE_LABELS[i] as SourceLabel;
  }
  return 'Self-Reported';
}

let _idCounter = 1;

/**
 * Generate `template.count` SalaryEntry records from a template.
 * Pass a numeric seed to keep output deterministic per template.
 */
export function generateEntries(template: EntryTemplate, seed: number): SalaryEntry[] {
  const rng     = makeLCG(seed);
  const entries: SalaryEntry[] = [];
  const [baseMin, baseMax]     = template.baseRange;
  const [bonusMin, bonusMax]   = template.bonusFrac;
  const [stockMin, stockMax]   = template.stockRange;
  const [yoeMin, yoeMax]       = template.yoeRange;

  for (let i = 0; i < template.count; i++) {
    const locationId = pick(template.locationIds, rng);
    const base       = Math.round(baseMin + rng() * (baseMax - baseMin));
    const bonusFrac  = bonusMin + rng() * (bonusMax - bonusMin);
    const bonus      = Math.round(base * bonusFrac);
    const stock      = Math.round(stockMin + rng() * (stockMax - stockMin));
    const yoe        = Math.round(yoeMin + rng() * (yoeMax - yoeMin));

    entries.push({
      id: `entry_${String(_idCounter++).padStart(4, '0')}`,
      company_id: template.companyId,
      level_id: template.levelId,
      location_id: locationId,
      base_salary: jitter(base, 0.05, rng),
      annual_bonus: jitter(bonus, 0.10, rng),
      stock_value_annual: jitter(stock, 0.15, rng),
      total_compensation: 0, // computed below
      currency: template.currency,
      reported_at: randomDate(rng),
      yoe,
      source_label: pickSource(rng),
    });

    // Compute total after jitter so it's always consistent
    const e = entries[entries.length - 1]!;
    e.total_compensation = e.base_salary + e.annual_bonus + e.stock_value_annual;
  }

  return entries;
}
