'use client';

/**
 * useFilters — URL-synchronized filter state via nuqs.
 *
 * All filter values are read from and written to URL search params.
 * Survives page refresh, is shareable, and updates without full-page re-renders.
 *
 * @example
 * const { filters, setFilters, activeFilterCount, clearAllFilters } = useFilters();
 * // Toggle a company
 * const next = filters.companies.includes(slug)
 *   ? filters.companies.filter(c => c !== slug)
 *   : [...filters.companies, slug];
 * setFilters({ companies: next, page: 1 });
 */
import { useCallback, useMemo } from 'react';
import { useQueryStates } from 'nuqs';
import { filterParsers, type FilterParams, type SortBy, type SortOrder } from '@/lib/filterState';
import { countActiveFilters, clearFilterParams } from '@/lib/filterEngine';

/* ── Hook return type ───────────────────────────────────────────────── */

export interface UseFiltersReturn {
  /** Current filter state (parsed from URL) */
  filters: FilterParams;
  /** Partial update — merges with current state, resets page to 1 unless page is included */
  setFilters: (partial: Partial<FilterParams>) => void;
  /** Replace the entire filter state */
  replaceFilters: (next: FilterParams) => void;
  /** Clear all filter dimensions (keeps sort and page=1) */
  clearAllFilters: () => void;
  /** Number of active filter dimensions (for badge count) */
  activeFilterCount: number;
  /** True if any filter dimension is active */
  hasActiveFilters: boolean;

  /* Convenience setters */
  toggleCompany:   (slug: string) => void;
  toggleLevel:     (level: string) => void;
  toggleLocation:  (locationId: string) => void;
  setSalaryRange:  (min: number, max: number) => void;
  setSort:         (sortBy: SortBy, sortOrder?: SortOrder) => void;
  setPage:         (page: number) => void;
}

/* ── Hook ───────────────────────────────────────────────────────────── */

export function useFilters(): UseFiltersReturn {
  const [rawFilters, setRawFilters] = useQueryStates(filterParsers, {
    // Shallow routing — no full navigation, just URL update
    history: 'push',
    // Batch all updates into a single URL write
    shallow: true,
  });

  // nuqs gives us exactly FilterParams — no extra massaging needed
  const filters = rawFilters as FilterParams;

  const setFilters = useCallback(
    (partial: Partial<FilterParams>) => {
      const update: Partial<FilterParams> = {
        ...partial,
        // Always reset page when changing filters (unless caller explicitly sets page)
        ...('page' in partial ? {} : { page: 1 }),
      };
      void setRawFilters(update);
    },
    [setRawFilters],
  );

  const replaceFilters = useCallback(
    (next: FilterParams) => void setRawFilters(next),
    [setRawFilters],
  );

  const clearAllFilters = useCallback(
    () => void setRawFilters(clearFilterParams(filters)),
    [filters, setRawFilters],
  );

  /* ── Derived values ─────────────────────────────────────────────── */

  const activeFilterCount = useMemo(
    () => countActiveFilters(filters),
    [filters],
  );

  const hasActiveFilters = activeFilterCount > 0;

  /* ── Convenience setters ────────────────────────────────────────── */

  const toggleCompany = useCallback(
    (slug: string) => {
      const next = filters.companies.includes(slug)
        ? filters.companies.filter((c) => c !== slug)
        : [...filters.companies, slug];
      setFilters({ companies: next });
    },
    [filters.companies, setFilters],
  );

  const toggleLevel = useCallback(
    (level: string) => {
      const next = filters.levels.includes(level)
        ? filters.levels.filter((l) => l !== level)
        : [...filters.levels, level];
      setFilters({ levels: next });
    },
    [filters.levels, setFilters],
  );

  const toggleLocation = useCallback(
    (locationId: string) => {
      const next = filters.locations.includes(locationId)
        ? filters.locations.filter((l) => l !== locationId)
        : [...filters.locations, locationId];
      setFilters({ locations: next });
    },
    [filters.locations, setFilters],
  );

  const setSalaryRange = useCallback(
    (min: number, max: number) => setFilters({ salaryMin: min, salaryMax: max }),
    [setFilters],
  );

  const setSort = useCallback(
    (sortBy: SortBy, sortOrder?: SortOrder) =>
      setFilters({ sortBy, ...(sortOrder !== undefined ? { sortOrder } : {}) }),
    [setFilters],
  );

  const setPage = useCallback(
    (page: number) => void setRawFilters({ page }),
    [setRawFilters],
  );

  return {
    filters,
    setFilters,
    replaceFilters,
    clearAllFilters,
    activeFilterCount,
    hasActiveFilters,
    toggleCompany,
    toggleLevel,
    toggleLocation,
    setSalaryRange,
    setSort,
    setPage,
  };
}
