'use client';

/**
 * useExplorerFilters — URL-synced state for the Salary Explorer.
 *
 * Extends the base useFilters hook with explorer-specific state:
 *   - q: debounced full-text search
 *   - ps: page size (25 | 50 | 100)
 *
 * The search input maintains local state that writes to the URL after 300ms.
 * All other state (companies, levels, locations, sort, page) comes from useFilters.
 */
import { useState, useCallback, useEffect, useRef } from 'react';
import { useQueryStates } from 'nuqs';
import { filterParsers } from '@/lib/filterState';
import type { FilterParams } from '@/lib/filterState';
import { countActiveFilters, clearFilterParams } from '@/lib/filterEngine';
import type { SortBy, SortOrder } from '@/lib/filterState';

export interface UseExplorerFiltersReturn {
  filters: FilterParams;
  /** Controlled value for the search input (not yet debounced to URL) */
  searchInput: string;
  setSearchInput: (value: string) => void;
  setFilters: (partial: Partial<FilterParams>) => void;
  clearAllFilters: () => void;
  activeFilterCount: number;
  hasActiveFilters: boolean;
  setPage: (page: number) => void;
  setPageSize: (ps: number) => void;
  setSort: (sortBy: SortBy, sortOrder: SortOrder) => void;
  setCompanies: (ids: string[]) => void;
  setLevels: (levels: string[]) => void;
  setLocations: (locations: string[]) => void;
  setSalaryRange: (min: number, max: number) => void;
  setYoeRange: (min: number, max: number) => void;
}

export function useExplorerFilters(): UseExplorerFiltersReturn {
  const [rawFilters, setRawFilters] = useQueryStates(filterParsers, {
    history: 'push',
    shallow: true,
  });

  const filters = rawFilters as FilterParams;

  // Local search input state — debounced writes go to URL
  const [searchInput, setSearchInputLocal] = useState(filters.q);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync local input when URL q changes externally (e.g. browser back/forward)
  useEffect(() => {
    setSearchInputLocal(filters.q);
  }, [filters.q]);

  const setSearchInput = useCallback(
    (value: string) => {
      setSearchInputLocal(value);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        void setRawFilters({ q: value, page: 1 });
      }, 300);
    },
    [setRawFilters],
  );

  const setFilters = useCallback(
    (partial: Partial<FilterParams>) => {
      void setRawFilters({ ...partial, ...('page' in partial ? {} : { page: 1 }) });
    },
    [setRawFilters],
  );

  const clearAllFilters = useCallback(() => {
    setSearchInputLocal('');
    void setRawFilters(clearFilterParams(filters));
  }, [filters, setRawFilters]);

  const setPage = useCallback(
    (page: number) => void setRawFilters({ page }),
    [setRawFilters],
  );

  const setPageSize = useCallback(
    (ps: number) => void setRawFilters({ ps, page: 1 }),
    [setRawFilters],
  );

  const setSort = useCallback(
    (sortBy: SortBy, sortOrder: SortOrder) =>
      void setRawFilters({ sortBy, sortOrder, page: 1 }),
    [setRawFilters],
  );

  const setCompanies = useCallback(
    (companies: string[]) => void setRawFilters({ companies, page: 1 }),
    [setRawFilters],
  );

  const setLevels = useCallback(
    (levels: string[]) => void setRawFilters({ levels, page: 1 }),
    [setRawFilters],
  );

  const setLocations = useCallback(
    (locations: string[]) => void setRawFilters({ locations, page: 1 }),
    [setRawFilters],
  );

  const setSalaryRange = useCallback(
    (salaryMin: number, salaryMax: number) => void setRawFilters({ salaryMin, salaryMax, page: 1 }),
    [setRawFilters],
  );

  const setYoeRange = useCallback(
    (yoeMin: number, yoeMax: number) => void setRawFilters({ yoeMin, yoeMax, page: 1 }),
    [setRawFilters],
  );

  const activeFilterCount = countActiveFilters(filters) + (filters.q.trim() ? 1 : 0) + (filters.yoeMin > 0 || filters.yoeMax > 0 ? 1 : 0);
  const hasActiveFilters = activeFilterCount > 0;

  return {
    filters,
    searchInput,
    setSearchInput,
    setFilters,
    clearAllFilters,
    activeFilterCount,
    hasActiveFilters,
    setPage,
    setPageSize,
    setSort,
    setCompanies,
    setLevels,
    setLocations,
    setSalaryRange,
    setYoeRange,
  };
}
