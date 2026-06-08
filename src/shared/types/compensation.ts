/**
 * Core compensation domain types.
 * These are the canonical shapes for ALL comp data across the platform.
 */

export type Currency = 'USD' | 'INR';

export type EquityType = 'RSU' | 'GSU' | 'ISO' | 'NSO' | 'ESOP';

export interface EquityGrant {
  type: EquityType;
  totalGrant: number;
  currency: Currency;
  vestingMonths: number;
  cliffMonths: number;
  /** Annualised value = totalGrant / (vestingMonths / 12) */
  annualisedValue: number;
}

export interface CompRecord {
  id: string;
  company: string;
  companySlug: string;
  level: string;           // raw company level string, e.g. "L5", "E5", "SDE 3"
  normalisedLevel: string; // mapped to standard, e.g. "L5"
  title: string;
  location: string;
  geo: string;             // DMA / city slug
  currency: Currency;
  base: number;
  targetBonus: number;
  signOnBonus: number;
  equity: EquityGrant | null;
  totalComp: number;       // base + targetBonus + (equity.annualisedValue ?? 0)
  yoe: number;
  submittedAt: string;     // ISO date string
  verified: boolean;
}

export interface LevelBand {
  level: string;           // "L3"
  title: string;           // "Junior Software Engineer"
  p10: number;
  p25: number;
  p50: number;
  p75: number;
  p90: number;
  base: number;
  bonus: number;
  equity: number;
  totalComp: number;       // = p50
  sampleSize: number;
}

export interface CompDistribution {
  buckets: number[];       // normalised 0–1 frequency, length 5–10
  min: number;
  max: number;
  median: number;
}
