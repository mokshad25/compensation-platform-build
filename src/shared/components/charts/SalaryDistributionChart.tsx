'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import type { TooltipContentProps } from 'recharts';
import type { FlatSalaryRecord } from '@/lib/data/transforms';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/lib/data/dataUtils';
import { ChartTooltip, ChartTooltipRow, ChartTooltipDivider } from './ChartTooltip';
import { ChartSkeleton } from './ChartSkeleton';
import { EmptyState } from '@/shared/components/feedback/EmptyState';
import { buildHistogramBuckets, type BucketPoint } from './chart-utils';

// Gradient of brand blues for histogram bars
const BAR_COLOR = '#3347f5';
const BAR_HOVER = '#1c1dd8';

// ── Tooltip ──────────────────────────────────────────────────────────────────

interface DistTooltipProps extends TooltipContentProps<number, string> {
  total: number;
  currency: 'INR' | 'USD';
}

function DistributionTooltip({ active, payload, total, currency }: DistTooltipProps) {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  if (!entry) return null;
  const bucket = entry.payload as BucketPoint;
  const pct    = total > 0 ? ((bucket.count / total) * 100).toFixed(1) : '0';

  return (
    <ChartTooltip label={bucket.label}>
      <ChartTooltipRow label="Count"      value={String(bucket.count)} />
      <ChartTooltipRow label="% of total" value={`${pct}%`} />
      <ChartTooltipDivider />
      <ChartTooltipRow
        label="Range"
        value={`${formatCurrency(bucket.min, currency)}–${bucket.max === Infinity ? '∞' : formatCurrency(bucket.max, currency)}`}
      />
    </ChartTooltip>
  );
}

// ── Chart ─────────────────────────────────────────────────────────────────────

export interface SalaryDistributionChartProps {
  records:    FlatSalaryRecord[];
  isLoading?: boolean;
  className?: string;
}

export function SalaryDistributionChart({
  records,
  isLoading = false,
  className,
}: SalaryDistributionChartProps) {
  if (isLoading) return <ChartSkeleton {...(className ? { className } : {})} />;

  const currency = (records[0]?.currency ?? 'INR') as 'INR' | 'USD';
  const buckets  = buildHistogramBuckets(records);
  const total    = records.length;

  if (buckets.length === 0) {
    return (
      <EmptyState
        title="No data"
        description="No salary records match the current filters."
        {...(className ? { className } : {})}
      />
    );
  }

  return (
    <div
      className={cn('w-full h-full', className)}
      role="img"
      aria-label="Total compensation distribution histogram"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={buckets}
          margin={{ top: 8, right: 4, bottom: 48, left: 0 }}
          barCategoryGap="8%"
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--color-border)"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 9, fill: 'var(--color-text-muted)' }}
            tickLine={false}
            axisLine={false}
            angle={-45}
            textAnchor="end"
            interval={0}
            height={52}
          />
          <YAxis
            tick={{ fontSize: 9, fill: 'var(--color-text-muted)' }}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
            width={28}
          />
          <Tooltip
            content={(props) => (
              <DistributionTooltip
                {...(props as Parameters<typeof DistributionTooltip>[0])}
                total={total}
                currency={currency}
              />
            )}
            cursor={{ fill: 'var(--color-bg-muted)', opacity: 0.6 }}
          />
          <Bar dataKey="count" radius={[3, 3, 0, 0]} aria-label="Salary count">
            {buckets.map((_, i) => (
              <Cell
                key={`cell-${i}`}
                fill={BAR_COLOR}
                className="transition-opacity"
                onMouseEnter={(e) => { (e.target as SVGElement).setAttribute('fill', BAR_HOVER); }}
                onMouseLeave={(e) => { (e.target as SVGElement).setAttribute('fill', BAR_COLOR); }}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
