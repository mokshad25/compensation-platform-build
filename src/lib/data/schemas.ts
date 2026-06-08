/**
 * Zod schemas + inferred TypeScript types for the mock data layer.
 * Runtime validation: use parseEntry / parseCompany etc. at API boundaries.
 */
import { z } from 'zod';

/* ── Enums ─────────────────────────────────────────────────────────────── */

export const CompanyTierSchema = z.enum(['faang', 'tier2', 'startup', 'india_unicorn']);
export type CompanyTier = z.infer<typeof CompanyTierSchema>;

export const IndustrySchema = z.enum([
  'ecommerce', 'fintech', 'saas', 'social', 'cloud',
  'delivery', 'hrtech', 'consumer', 'infra',
]);
export type Industry = z.infer<typeof IndustrySchema>;

export const CurrencySchema = z.enum(['INR', 'USD']);
export type Currency = z.infer<typeof CurrencySchema>;

export const GeoSchema = z.enum(['india', 'us', 'remote_india']);
export type Geo = z.infer<typeof GeoSchema>;

export const SourceLabelSchema = z.enum([
  'Verified Offer',
  'Self-Reported',
  'Blind',
  'LinkedIn DM',
  'Anonymous',
]);
export type SourceLabel = z.infer<typeof SourceLabelSchema>;

/* ── Company ───────────────────────────────────────────────────────────── */

export const CompanySchema = z.object({
  /** UUID-like stable ID */
  id: z.string(),
  /** Display name */
  name: z.string(),
  /** URL-safe identifier */
  slug: z.string(),
  industry: IndustrySchema,
  /** Headcount bracket e.g. "1,000–5,000" */
  size: z.string(),
  hq_location: z.string(),
  /** 2-letter initials used as logo placeholder */
  logo_placeholder: z.string().max(2),
  tier: CompanyTierSchema,
  founded: z.number().optional(),
  is_india_headquartered: z.boolean(),
});
export type Company = z.infer<typeof CompanySchema>;

/* ── Level ─────────────────────────────────────────────────────────────── */

export const LevelSchema = z.object({
  id: z.string(),
  company_id: z.string(),
  /** Full display title e.g. "Software Development Engineer II" */
  title: z.string(),
  /** Short chip label e.g. "SDE-2" */
  short_title: z.string(),
  /** Sort order within company; lower = more junior */
  order: z.number().int().min(1),
  /** Canonical cross-company level e.g. "L3" / "L4" / "L5" */
  normalised_level: z.string(),
  yoe_min: z.number().min(0),
  yoe_max: z.number().min(0),
});
export type Level = z.infer<typeof LevelSchema>;

/* ── Location ──────────────────────────────────────────────────────────── */

export const LocationSchema = z.object({
  id: z.string(),
  city: z.string(),
  country: z.string(),
  /** Human-readable region label */
  region: z.string(),
  geo: GeoSchema,
  /**
   * Cost-of-living index relative to NYC = 100.
   * Bangalore ≈ 28, San Francisco ≈ 95, Seattle ≈ 82.
   */
  cost_of_living_index: z.number().positive(),
});
export type Location = z.infer<typeof LocationSchema>;

/* ── SalaryEntry ───────────────────────────────────────────────────────── */

export const SalaryEntrySchema = z.object({
  id: z.string(),
  company_id: z.string(),
  level_id: z.string(),
  location_id: z.string(),
  /** Annual base salary in local currency */
  base_salary: z.number().positive(),
  /** Annual target bonus in local currency */
  annual_bonus: z.number().min(0),
  /** Annualised stock value in local currency */
  stock_value_annual: z.number().min(0),
  /** base_salary + annual_bonus + stock_value_annual */
  total_compensation: z.number().positive(),
  currency: CurrencySchema,
  /** ISO date string e.g. "2024-03-15" */
  reported_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** Years of total experience at submission time */
  yoe: z.number().min(0).max(40),
  source_label: SourceLabelSchema,
});
export type SalaryEntry = z.infer<typeof SalaryEntrySchema>;

/* ── Validation helpers ────────────────────────────────────────────────── */

export const parseEntry   = (raw: unknown) => SalaryEntrySchema.parse(raw);
export const parseCompany = (raw: unknown) => CompanySchema.parse(raw);
export const parseLevel   = (raw: unknown) => LevelSchema.parse(raw);
export const parseLocation = (raw: unknown) => LocationSchema.parse(raw);
