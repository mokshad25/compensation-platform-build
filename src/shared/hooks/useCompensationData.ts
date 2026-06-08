'use client';

/**
 * useCompensationData — simulates async data fetching with loading/error states.
 *
 * In production: swap `simulateFetch` for a React Query call to `/api/salaries`.
 * Today: applies filterEngine synchronously over the mock flatRecords set,
 * wrapped in a useTransition + local state to give realistic loading UX.
 *
 * @example
 * const { records, pagination, isLoading, error, isEmpty } = useCompensationData();
 * // uses active URL filter state automatically via useFilters()
 */
import { useState, useEffect, useTransition, useMemo, useRef } from 'react';
import { flatRecords, type FlatSalaryRecord } from '@/lib/data';
import { runFilterEngine, PAGE_SIZE, type FilterResult } from '@/lib/filterEngine';
import { useFilters } from './useFilters';
/* ── Types ──────────────────────────────────────────────────────────── */

export interface CompensationDataState {
  records:       FlatSalaryRecord[];
  pagination:    FilterResult['pagination'];
  appliedCount:  number;
  totalCount:    number;
  isEmpty:       boolean;
  filtersActive: boolean;
  isLoading:     boolean;
  isPending:     boolean;  // React concurrent mode pending
  error:         Error | null;
}

/* ── Simulate network latency ────────────────────────────────────────── */

/** Artificial delay so skeleton states are visible during development */
const SIMULATED_DELAY_MS = 120;

function simulateFetch(
  ...args: Parameters<typeof runFilterEngine>
): Promise<FilterResult> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(runFilterEngine(...args));
      } catch (err) {
        reject(err instanceof Error ? err : new Error(String(err)));
      }
    }, SIMULATED_DELAY_MS);
  });
}

/* ── Initial state ───────────────────────────────────────────────────── */

const INITIAL_STATE: CompensationDataState = {
  records:       [],
  pagination:    { total: 0, page: 1, pageSize: PAGE_SIZE, totalPages: 0, hasNext: false, hasPrev: false },
  appliedCount:  0,
  totalCount:    flatRecords.length,
  isEmpty:       false,
  filtersActive: false,
  isLoading:     true,
  isPending:     false,
  error:         null,
};

/* ── Hook ────────────────────────────────────────────────────────────── */

export function useCompensationData(pageSize = PAGE_SIZE): CompensationDataState {
  const { filters } = useFilters();
  const [state, setState] = useState<CompensationDataState>(INITIAL_STATE);
  const [isPending, startTransition] = useTransition();

  // Stable ref to avoid closure stale data issues
  const latestFiltersRef = useRef(filters);
  latestFiltersRef.current = filters;

  // Serialise filters to detect actual changes (avoids object identity re-renders)
  const filtersKey = useMemo(
    () => JSON.stringify(filters),
    [filters],
  );

  useEffect(() => {
    let cancelled = false;

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    startTransition(() => {
      simulateFetch(flatRecords, latestFiltersRef.current, pageSize)
        .then((result) => {
          if (cancelled) return;
          setState({
            records:       result.records,
            pagination:    result.pagination,
            appliedCount:  result.appliedCount,
            totalCount:    result.totalCount,
            isEmpty:       result.isEmpty,
            filtersActive: result.filtersActive,
            isLoading:     false,
            isPending:     false,
            error:         null,
          });
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          setState((prev) => ({
            ...prev,
            isLoading: false,
            isPending: false,
            error: err instanceof Error ? err : new Error('Failed to load data'),
          }));
        });
    });

    return () => { cancelled = true; };
  // filtersKey is the derived stable dep — avoids deep-equal comparison
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersKey, pageSize]);

  return { ...state, isPending };
}

/* ── Server-side equivalent (for RSC / initial render) ──────────────── */

/**
 * Pure server-side version — no React, no side-effects.
 * Use in Server Components to pre-populate initial data.
 *
 * @example
 * import { getCompensationData } from '@/shared/hooks/useCompensationData';
 * const { records, pagination } = getCompensationData(searchParams);
 */
export { runFilterEngine as getCompensationData } from '@/lib/filterEngine';
