/**
 * Mock data layer — three export shapes + utilities.
 *
 * Usage:
 *   import { mockData, flatRecords, aggregatedData } from '@/lib/data';
 *   import { filterEntries, sortEntries, paginateEntries } from '@/lib/data';
 *
 * Shape 1 — Normalised (entity tables, use for joins):
 *   mockData.companies, mockData.levels, mockData.locations, mockData.salaries
 *
 * Shape 2 — Denormalised (flat records, use for table display):
 *   flatRecords  (pre-computed; import getDenormalisedRecords for custom subsets)
 *
 * Shape 3 — Aggregated (percentile bands per company×level, use for charts):
 *   aggregatedData  (pre-computed; import getAggregatedDataset for custom subsets)
 */

// ── Schemas / types ───────────────────────────────────────────────────
export type {
  Company, Level, Location, SalaryEntry,
  CompanyTier, Industry, Currency, Geo, SourceLabel,
} from './schemas';
export {
  CompanySchema, LevelSchema, LocationSchema, SalaryEntrySchema,
  parseEntry, parseCompany, parseLevel, parseLocation,
} from './schemas';

// ── Seed entities ─────────────────────────────────────────────────────
export { COMPANIES, COMPANY_BY_ID }   from './companies';
export { LEVELS, LEVEL_BY_ID, levelsByCompany } from './levels';
export { LOCATIONS, LOCATION_BY_ID }  from './locations';
export { SALARY_ENTRIES }             from './salaries';

// ── Factory (generate additional entries in tests/Storybook) ──────────
export { generateEntries }            from './factory';
export type { EntryTemplate }         from './factory';

// ── Three export shapes ───────────────────────────────────────────────
export {
  getNormalisedDataset,
  getDenormalisedRecords,
  getAggregatedDataset,
} from './transforms';
export type {
  NormalisedDataset,
  FlatSalaryRecord,
  LevelAggregate,
  PercentileBand,
} from './transforms';

// ── Utilities ─────────────────────────────────────────────────────────
export {
  filterEntries,
  sortEntries,
  paginateEntries,
  aggregateByLevel,
  getPercentile,
  getPercentiles,
  formatCurrency,
  getTotalCompBuckets,
  getCompanyComparison,
} from './dataUtils';
export type {
  FilterOptions,
  SortableField,
  PaginationResult,
  LevelSummary,
} from './dataUtils';

// ── Pre-computed shapes (lazy-initialised on first import) ────────────
import { getDenormalisedRecords, getAggregatedDataset, getNormalisedDataset } from './transforms';

/** Shape 1: normalised entity tables */
export const mockData     = getNormalisedDataset();
/** Shape 2: pre-joined flat records for table display */
export const flatRecords  = getDenormalisedRecords();
/** Shape 3: percentile bands per company×level for charts */
export const aggregatedData = getAggregatedDataset();
