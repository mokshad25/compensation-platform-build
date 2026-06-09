'use client';

/**
 * useSalaryQuery — applies filter/search/sort/pagination to the full dataset.
 *
 * The full dataset is passed in as a prop (loaded server-side to avoid
 * bundling the raw data into client JS). All operations run synchronously
 * in the browser — no network calls needed for 220 records.
 */
import { useMemo } from 'react';
import type { FlatSalaryRecord } from '@/lib/data/transforms';
import { filterEntries } from '@/lib/data/dataUtils';
import type { FilterParams } from '@/lib/filterState';

export interface SalaryQueryResult {
  filtered: FlatSalaryRecord[];
  totalCount: number;
  filteredCount: number;
  isEmpty: boolean;
}

export function useSalaryQuery(
  allRecords: FlatSalaryRecord[],
  filters: FilterParams,
): SalaryQueryResult {
  return useMemo(() => {
    const filterOpts = {
      ...(filters.companies.length ? { companies: filters.companies } : {}),
      ...(filters.levels.length    ? { levels: filters.levels }       : {}),
      ...(filters.locations.length ? { locations: filters.locations } : {}),
      ...(filters.salaryMin > 0    ? { tcMin: filters.salaryMin }     : {}),
      ...(filters.salaryMax > 0    ? { tcMax: filters.salaryMax }     : {}),
      ...(filters.q.trim()         ? { query: filters.q.trim() }      : {}),
    };

    const hasFilters =
      filters.companies.length > 0 ||
      filters.levels.length    > 0 ||
      filters.locations.length > 0 ||
      filters.salaryMin        > 0 ||
      filters.salaryMax        > 0 ||
      filters.q.trim().length  > 0;

    const filtered = hasFilters
      ? filterEntries(allRecords, filterOpts)
      : allRecords;

    return {
      filtered,
      totalCount:    allRecords.length,
      filteredCount: filtered.length,
      isEmpty:       filtered.length === 0,
    };
  }, [allRecords, filters]);
}
