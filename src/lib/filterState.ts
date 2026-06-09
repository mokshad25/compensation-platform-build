/**
 * Canonical nuqs filter-state schema for CompTrack.
 *
 * Defined once here, consumed by:
 *   - useFilters (client hook)
 *   - createSearchParamsCache (server components / RSC)
 *   - filterEngine (pure functions)
 *
 * URL shape example:
 *   ?companies=google&companies=meta&levels=L4&levels=L5
 *   &salaryMin=5000000&salaryMax=20000000
 *   &sortBy=total_compensation&sortOrder=desc&page=1
 */
import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  createSearchParamsCache,
} from 'nuqs/server';

/* ── Sort options ────────────────────────────────────────────────────── */

export const SORT_BY_VALUES = [
  'total_compensation',
  'base_salary',
  'stock_value_annual',
  'annual_bonus',
  'yoe',
  'reported_at',
] as const;
export type SortBy = (typeof SORT_BY_VALUES)[number];

export const SORT_ORDER_VALUES = ['asc', 'desc'] as const;
export type SortOrder = (typeof SORT_ORDER_VALUES)[number];

/* ── Parser definitions ──────────────────────────────────────────────── */

export const PAGE_SIZE_VALUES = [25, 50, 100] as const;
export type PageSize = (typeof PAGE_SIZE_VALUES)[number];

export const filterParsers = {
  /** Company slugs — multi-select, e.g. ?companies=google&companies=meta */
  companies:  parseAsArrayOf(parseAsString).withDefault([]),
  /** Normalised level keys — e.g. ?levels=L4&levels=L5 */
  levels:     parseAsArrayOf(parseAsString).withDefault([]),
  /** Location IDs — e.g. ?locations=blr&locations=hyd */
  locations:  parseAsArrayOf(parseAsString).withDefault([]),
  /** Minimum total compensation in local currency (0 = no lower bound) */
  salaryMin:  parseAsInteger.withDefault(0),
  /** Maximum total compensation in local currency (0 = no upper bound) */
  salaryMax:  parseAsInteger.withDefault(0),
  /** Field to sort results by */
  sortBy:     parseAsStringLiteral(SORT_BY_VALUES).withDefault('total_compensation'),
  /** Sort direction */
  sortOrder:  parseAsStringLiteral(SORT_ORDER_VALUES).withDefault('desc'),
  /** 1-based page index */
  page:       parseAsInteger.withDefault(1),
  /** Full-text search across company, role, location */
  q:          parseAsString.withDefault(''),
  /** Rows per page */
  ps:         parseAsInteger.withDefault(25),
  /** Min years of experience (0 = no lower bound) */
  yoeMin:     parseAsInteger.withDefault(0),
  /** Max years of experience (0 = no upper bound) */
  yoeMax:     parseAsInteger.withDefault(0),
} as const;

/** Inferred filter state type (matches useQueryStates output) */
export type FilterParams = {
  companies:  string[];
  levels:     string[];
  locations:  string[];
  salaryMin:  number;
  salaryMax:  number;
  sortBy:     SortBy;
  sortOrder:  SortOrder;
  page:       number;
  q:          string;
  ps:         number;
  yoeMin:     number;
  yoeMax:     number;
};

/** Default values (mirrors parser defaults — single source of truth) */
export const DEFAULT_FILTER_PARAMS: FilterParams = {
  companies:  [],
  levels:     [],
  locations:  [],
  salaryMin:  0,
  salaryMax:  0,
  sortBy:     'total_compensation',
  sortOrder:  'desc',
  page:       1,
  q:          '',
  ps:         25,
  yoeMin:     0,
  yoeMax:     0,
};

/**
 * Server-side cache — use in async server components / route handlers.
 *
 * @example
 * import { filterCache } from '@/lib/filterState';
 * const { companies, levels, page } = filterCache.parse(searchParams);
 */
export const filterCache = createSearchParamsCache(filterParsers);
