'use client';

import { useMemo } from 'react';
import type { FlatSalaryRecord } from '@/lib/data/transforms';
import {
  buildHistogramBuckets,
  aggregateLevelBreakdown,
  aggregateLevelProgression,
  aggregateLocationComparison,
  aggregatePercentileBands,
} from './chart-utils';

/**
 * Memoizes all chart aggregations for a fixed records array.
 * Pass the same reference across renders to avoid re-aggregating.
 */
export function useChartData(records: FlatSalaryRecord[], companySlugs: string[] = []) {
  const histogramBuckets = useMemo(
    () => buildHistogramBuckets(records),
    [records],
  );

  const levelBreakdown = useMemo(
    () => aggregateLevelBreakdown(records),
    [records],
  );

  const locationComparison = useMemo(
    () => aggregateLocationComparison(records),
    [records],
  );

  const percentileBands = useMemo(
    () => aggregatePercentileBands(records),
    [records],
  );

  const levelProgression = useMemo(
    () => aggregateLevelProgression(companySlugs, records),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [records, ...companySlugs],
  );

  return { histogramBuckets, levelBreakdown, locationComparison, percentileBands, levelProgression };
}
