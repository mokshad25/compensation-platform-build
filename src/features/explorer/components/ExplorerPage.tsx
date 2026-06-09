'use client';

import { useMemo, useState, useCallback, useRef } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import type { FlatSalaryRecord } from '@/lib/data/transforms';
import { useExplorerFilters } from '../hooks/useExplorerFilters';
import { useSalaryQuery } from '../hooks/useSalaryQuery';
import { useFilterOptions } from '../hooks/useFilterOptions';
import { SalaryTable } from './SalaryTable';
import { FilterSidebar } from './FilterSidebar';
import { FilterChipBar } from './FilterChipBar';
import type { SortBy, SortOrder } from '@/lib/filterState';
import { cn } from '@/utils/cn';
import { useFocusTrap } from '@/shared/hooks/useFocusTrap';
import { LiveRegion } from '@/shared/components/feedback/LiveRegion';
import { toast } from 'sonner';

interface ExplorerPageProps {
  allRecords: FlatSalaryRecord[];
}

export function ExplorerPage({ allRecords }: ExplorerPageProps) {
  const {
    filters,
    searchInput,
    setSearchInput,
    setPage,
    setPageSize,
    setSort,
    clearAllFilters,
    setCompanies,
    setLevels,
    setLocations,
    setSalaryRange,
    setYoeRange,
    activeFilterCount,
  } = useExplorerFilters();

  const { filtered, totalCount } = useSalaryQuery(allRecords, filters);
  const { companies } = useFilterOptions(allRecords);

  const companyNames = useMemo(
    () => new Map(companies.map((c) => [c.id, c.name])),
    [companies],
  );

  // Sort filtered records for TanStack Table
  const sortedFiltered = useMemo(() => {
    const key = filters.sortBy as keyof FlatSalaryRecord;
    return [...filtered].sort((a, b) => {
      const av = a[key];
      const bv = b[key];
      let cmp = 0;
      if (typeof av === 'number' && typeof bv === 'number') cmp = av - bv;
      else cmp = String(av).localeCompare(String(bv));
      return filters.sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [filtered, filters.sortBy, filters.sortOrder]);

  const [mobileOpen, setMobileOpen] = useState(false);
  const filterBtnRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useFocusTrap(mobileOpen, filterBtnRef) as React.RefObject<HTMLDivElement>;

  const handleRemoveCompany = useCallback(
    (slug: string) => setCompanies(filters.companies.filter((c) => c !== slug)),
    [filters.companies, setCompanies],
  );
  const handleRemoveLevel = useCallback(
    (lvl: string) => setLevels(filters.levels.filter((l) => l !== lvl)),
    [filters.levels, setLevels],
  );
  const handleRemoveLocation = useCallback(
    (loc: string) => setLocations(filters.locations.filter((l) => l !== loc)),
    [filters.locations, setLocations],
  );
  const handleClearSalary = useCallback(() => setSalaryRange(0, 0), [setSalaryRange]);
  const handleClearYoe    = useCallback(() => setYoeRange(0, 0),    [setYoeRange]);
  const handleClearSearch = useCallback(() => setSearchInput(''),   [setSearchInput]);
  const handleClearAll    = useCallback(() => {
    clearAllFilters();
    toast('All filters cleared', { duration: 3000 });
  }, [clearAllFilters]);

  const sidebarProps = {
    allRecords,
    filters,
    onCompaniesChange: setCompanies,
    onLevelsChange: setLevels,
    onLocationsChange: setLocations,
    onSalaryChange: setSalaryRange,
    onYoeChange: setYoeRange,
    onClearAll: handleClearAll,
  };

  const chipBarProps = {
    filters,
    searchInput,
    companyNames,
    onRemoveCompany: handleRemoveCompany,
    onRemoveLevel:   handleRemoveLevel,
    onRemoveLocation: handleRemoveLocation,
    onClearSalary:   handleClearSalary,
    onClearYoe:      handleClearYoe,
    onClearSearch:   handleClearSearch,
    onClearAll:      handleClearAll,
  };

  const filteredCount = filtered.length;
  const isFiltered = filteredCount !== totalCount;

  // Live region: announce result count when filters change
  const liveMessage = isFiltered ? `${filteredCount.toLocaleString()} results shown` : '';

  return (
    <div className="flex min-h-screen bg-white dark:bg-zinc-950">
      {/* ── Desktop sidebar ───────────────────────────────── */}
      <aside className="hidden md:flex flex-col w-60 flex-shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 sticky top-0 h-screen overflow-y-auto">
        <FilterSidebar {...sidebarProps} className="flex-1" />
      </aside>

      {/* ── Main content ──────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Page header */}
        <div className="flex items-center justify-between gap-4 px-4 md:px-6 py-5 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 leading-tight">
              Salary Explorer
            </h1>
            <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              {isFiltered ? (
                <>
                  <span className="text-zinc-800 dark:text-zinc-200 font-medium">{filteredCount.toLocaleString()}</span>
                  {' '}of {totalCount.toLocaleString()} results — filtered
                </>
              ) : (
                <>Browse {totalCount.toLocaleString()} verified salary reports across{' '}
                {new Set(allRecords.map((r) => r.company_id)).size} companies.</>
              )}
            </p>
          </div>

          {/* Mobile filter button */}
          <button
            ref={filterBtnRef}
            onClick={() => setMobileOpen(true)}
            aria-label={activeFilterCount > 0 ? `Filters — ${activeFilterCount} active` : 'Open filters'}
            aria-haspopup="dialog"
            aria-expanded={mobileOpen}
            className={cn(
              'md:hidden flex items-center gap-1.5 px-3 py-2 rounded-lg border text-[13px] font-medium transition-colors',
              activeFilterCount > 0
                ? 'border-blue-500 text-blue-700 bg-blue-50 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-700'
                : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 bg-white dark:bg-zinc-900',
            )}
          >
            <SlidersHorizontal size={14} aria-hidden="true" />
            Filters
            {activeFilterCount > 0 && (
              <span aria-hidden="true" className="flex items-center justify-center w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold leading-none">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Active filter chips */}
        <FilterChipBar {...chipBarProps} />

        {/* Table */}
        <div className="p-4 md:p-6">
          <SalaryTable
            data={sortedFiltered}
            totalCount={totalCount}
            searchInput={searchInput}
            onSearchChange={setSearchInput}
            pageParam={filters.page}
            pageSizeParam={filters.ps}
            sortByParam={filters.sortBy as SortBy}
            sortOrderParam={filters.sortOrder as SortOrder}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            onSortChange={setSort}
            onClearFilters={clearAllFilters}
          />
        </div>
      </div>

      {/* Live region: announce filter result count changes */}
      <LiveRegion message={liveMessage} />

      {/* ── Mobile bottom sheet ───────────────────────────── */}
      {mobileOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/40 md:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          {/* Sheet — role="dialog" with focus trap */}
          <div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white dark:bg-zinc-950 rounded-t-2xl shadow-2xl max-h-[85dvh] flex flex-col"
          >
            {/* Handle + close */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="w-8 h-1 rounded-full bg-zinc-200 dark:bg-zinc-700" aria-hidden="true" />
              <button
                onClick={() => setMobileOpen(false)}
                className="ml-auto text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 p-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                aria-label="Close filters"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <FilterSidebar
              {...sidebarProps}
              className="flex-1 overflow-y-auto"
            />
            <div className="p-4 border-t border-zinc-100 dark:border-zinc-800">
              <button
                onClick={() => setMobileOpen(false)}
                className="w-full py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[14px] font-semibold"
              >
                Show {filteredCount.toLocaleString()} results
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
