/**
 * filterEngine — pure, synchronous orchestrator.
 *
 * Takes FlatSalaryRecord[] + FilterParams → FilterResult.
 * Composes the primitive operations from dataUtils.
 * No React, no side-effects — safe to call from server, workers, or tests.
 */
import type { FlatSalaryRecord } from './data/transforms';
import type { FilterParams, SortBy } from './filterState';
import {
  filterEntries,
  sortEntries,
  paginateEntries,
  type FilterOptions,
  type SortableField,
  type PaginationResult,
} from './data/dataUtils';

/* ── Types ──────────────────────────────────────────────────────────── */

export interface FilterResult {
  records:      FlatSalaryRecord[];
  pagination:   Omit<PaginationResult<unknown>, 'data'>;
  appliedCount: number;       // records after filter, before pagination
  totalCount:   number;       // total unfiltered records
  isEmpty:      boolean;
  filtersActive: boolean;
}

export const PAGE_SIZE = 25;

/* ── SortBy → SortableField mapping ────────────────────────────────── */

/** Maps nuqs sortBy enum → FlatSalaryRecord key accepted by sortEntries() */
const SORT_KEY_MAP: Record<SortBy, SortableField> = {
  total_compensation: 'total_compensation',
  base_salary:        'base_salary',
  stock_value_annual: 'stock_value_annual',
  annual_bonus:       'annual_bonus',
  yoe:                'yoe',
  reported_at:        'reported_at',
};

/* ── Main engine function ───────────────────────────────────────────── */

/**
 * Run the full filter → sort → paginate pipeline.
 *
 * @param allRecords  Source dataset (typically `flatRecords` from mock data)
 * @param params      Filter params from nuqs URL state
 * @param pageSize    Rows per page (default PAGE_SIZE = 25)
 */
export function runFilterEngine(
  allRecords: FlatSalaryRecord[],
  params: FilterParams,
  pageSize: number = PAGE_SIZE,
): FilterResult {
  const totalCount = allRecords.length;

  // Build FilterOptions from FilterParams
  const filterOpts: FilterOptions = {
    ...(params.companies.length  ? { companies: params.companies } : {}),
    ...(params.levels.length     ? { levels: params.levels }       : {}),
    ...(params.locations.length  ? { locations: params.locations } : {}),
    ...(params.salaryMin > 0     ? { tcMin: params.salaryMin }     : {}),
    ...(params.salaryMax > 0     ? { tcMax: params.salaryMax }     : {}),
    ...(params.q?.trim()         ? { query: params.q.trim() }      : {}),
    ...(params.yoeMin > 0        ? { yoeMin: params.yoeMin }        : {}),
    ...(params.yoeMax > 0        ? { yoeMax: params.yoeMax }        : {}),
  };

  const filtersActive =
    params.companies.length > 0 ||
    params.levels.length    > 0 ||
    params.locations.length > 0 ||
    params.salaryMin        > 0 ||
    params.salaryMax        > 0 ||
    params.yoeMin           > 0 ||
    params.yoeMax           > 0 ||
    (params.q?.trim().length ?? 0) > 0;

  // 1. Filter
  const filtered = filtersActive
    ? filterEntries(allRecords, filterOpts)
    : allRecords;

  const appliedCount = filtered.length;

  // 2. Sort
  const sortKey = SORT_KEY_MAP[params.sortBy];
  const sorted  = sortEntries(filtered, sortKey, params.sortOrder);

  // 3. Paginate
  const paginated = paginateEntries(sorted, params.page, pageSize);

  return {
    records:      paginated.data,
    pagination:   {
      total:      paginated.total,
      page:       paginated.page,
      pageSize:   paginated.pageSize,
      totalPages: paginated.totalPages,
      hasNext:    paginated.hasNext,
      hasPrev:    paginated.hasPrev,
    },
    appliedCount,
    totalCount,
    isEmpty:      appliedCount === 0,
    filtersActive,
  };
}

/* ── Derived helpers ────────────────────────────────────────────────── */

/**
 * Count the number of active filter dimensions (not counting sort/page).
 * Used by useFilters to show the filter badge count.
 */
export function countActiveFilters(params: FilterParams): number {
  let count = 0;
  if (params.companies.length > 0) count++;
  if (params.levels.length    > 0) count++;
  if (params.locations.length > 0) count++;
  if (params.salaryMin        > 0) count++;
  if (params.salaryMax        > 0) count++;
  return count;
}

/**
 * Reset filter params to defaults — returns a new object, does not mutate.
 * Keeps sortBy/sortOrder as-is (those are not "filters").
 */
export function clearFilterParams(current: FilterParams): FilterParams {
  return {
    companies: [],
    levels:    [],
    locations: [],
    salaryMin: 0,
    salaryMax: 0,
    sortBy:    current.sortBy,
    sortOrder: current.sortOrder,
    page:      1,
    q:         '',
    ps:        current.ps,
    yoeMin:    0,
    yoeMax:    0,
  };
}
