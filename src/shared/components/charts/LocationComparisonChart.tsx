'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, LabelList,
} from 'recharts';
import type { TooltipContentProps } from 'recharts';
import type { FlatSalaryRecord } from '@/lib/data/transforms';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/lib/data/dataUtils';
import { ChartTooltip, ChartTooltipRow, ChartTooltipDivider } from './ChartTooltip';
import { ChartSkeleton } from './ChartSkeleton';
import { EmptyState } from '@/shared/components/feedback/EmptyState';
import { aggregateLocationComparison, type LocationPoint } from './chart-utils';
import { GEO_COLOR, GEO_LABEL } from './chart-colors';

// ── Tooltip ──────────────────────────────────────────────────────────────────

function LocationTooltip({ active, payload }: TooltipContentProps<number, string>) {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  if (!entry) return null;
  const pt = entry.payload as LocationPoint;

  return (
    <ChartTooltip label={pt.city}>
      <ChartTooltipRow
        label="Region"
        value={GEO_LABEL[pt.geo] ?? pt.geo}
        {...(GEO_COLOR[pt.geo] ? { color: GEO_COLOR[pt.geo] } : {})}
      />
      <ChartTooltipDivider />
      <ChartTooltipRow
        label="Median TC"
        value={formatCurrency(pt.median, pt.currency as 'INR' | 'USD', false)}
      />
      <ChartTooltipRow label="Sample size" value={String(pt.count)} />
    </ChartTooltip>
  );
}

// ── Region legend ─────────────────────────────────────────────────────────────

function RegionLegend({ geos }: { geos: string[] }) {
  const unique = [...new Set(geos)];
  return (
    <div className="flex items-center gap-4 justify-center flex-wrap text-[11px] text-zinc-500 dark:text-zinc-400 mt-2">
      {unique.map(geo => (
        <span key={geo} className="flex items-center gap-1.5">
          <span
            className="inline-block w-2.5 h-2.5 rounded-[2px] shrink-0"
            style={{ background: GEO_COLOR[geo] ?? '#71717a' }}
            aria-hidden="true"
          />
          {GEO_LABEL[geo] ?? geo}
        </span>
      ))}
    </div>
  );
}

// ── Chart ─────────────────────────────────────────────────────────────────────

export interface LocationComparisonChartProps {
  records:    FlatSalaryRecord[];
  isLoading?: boolean;
  className?: string;
}

export function LocationComparisonChart({
  records,
  isLoading = false,
  className,
}: LocationComparisonChartProps) {
  if (isLoading) return <ChartSkeleton {...(className ? { className } : {})} />;

  const data = aggregateLocationComparison(records);

  if (data.length === 0) {
    return (
      <EmptyState
        title="No location data"
        description="No salary records with location information match the current filters."
        {...(className ? { className } : {})}
      />
    );
  }

  const currency = (data[0]?.currency ?? 'INR') as 'INR' | 'USD';
  const geos     = data.map(d => d.geo);
  // Dynamic left margin — capped tighter so chart works at 320px
  const maxLen     = Math.max(...data.map(d => d.city.length));
  const leftMargin = Math.min(maxLen * 5.5 + 4, 96);

  return (
    <div className={cn('w-full h-full flex flex-col', className)}>
      <div
        className="flex-1 min-h-0"
        role="img"
        aria-label="Median total compensation comparison by location — sorted descending"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 8, right: 64, bottom: 8, left: leftMargin }}
            barCategoryGap="20%"
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
            <XAxis
              type="number"
              tickFormatter={(v: number) => formatCurrency(v, currency, true)}
              tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              type="category"
              dataKey="city"
              tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
              tickLine={false}
              axisLine={false}
              width={leftMargin}
            />
            <Tooltip
              content={(props) => (
                <LocationTooltip {...(props as Parameters<typeof LocationTooltip>[0])} />
              )}
              cursor={{ fill: 'var(--color-bg-muted)', opacity: 0.6 }}
            />
            <Bar dataKey="median" name="Median TC" radius={[0, 3, 3, 0]}>
              {data.map((entry, i) => (
                <Cell
                  key={`cell-${i}`}
                  fill={GEO_COLOR[entry.geo] ?? '#3347f5'}
                />
              ))}
              <LabelList
                dataKey="median"
                position="right"
                formatter={(v: unknown) => formatCurrency(v as number, currency, true)}
                style={{ fontSize: 10, fill: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <RegionLegend geos={geos} />
    </div>
  );
}
