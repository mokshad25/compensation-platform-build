'use client';

import {
  ComposedChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import type { TooltipContentProps } from 'recharts';
import type { BarShapeProps } from 'recharts';
import type { FlatSalaryRecord } from '@/lib/data/transforms';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/lib/data/dataUtils';
import { ChartTooltip, ChartTooltipRow, ChartTooltipDivider } from './ChartTooltip';
import { ChartSkeleton } from './ChartSkeleton';
import { EmptyState } from '@/shared/components/feedback/EmptyState';
import { aggregatePercentileBands, type PercentileBandPoint } from './chart-utils';
import { CHART_COLORS } from './chart-colors';

const BOX_COLOR      = CHART_COLORS.base;
const WHISKER_COLOR  = CHART_COLORS.base;
const IQR_FILL       = 'rgba(51,71,245,0.12)';
const WHISKER_FILL   = 'rgba(51,71,245,0.06)';

// ── Custom bar shapes ─────────────────────────────────────────────────────────

/** IQR box (p25–p75) with embedded median line */
function IQRBarShape(rawProps: unknown) {
  const props = rawProps as BarShapeProps;
  const { x = 0, y = 0, width = 0, height = 0, payload } = props;
  if (height <= 0 || width <= 0) return null;

  const pt        = payload as PercentileBandPoint | undefined;
  const p25       = pt?.p25 ?? 0;
  const p50       = pt?.p50 ?? 0;
  const p75       = pt?.p75 ?? 0;
  const iqrRange  = p75 - p25;
  // Fraction of median within IQR (0 = at p25, 1 = at p75)
  const fraction  = iqrRange > 0 ? (p50 - p25) / iqrRange : 0.5;
  // In SVG, y increases downward; p75 is at top (y), p25 at bottom (y + height)
  const medianY   = y + height * (1 - fraction);
  const inset     = width * 0.12;

  return (
    <g role="img" aria-label={`IQR box: p25=${p25} p50=${p50} p75=${p75}`}>
      <rect
        x={x + inset}
        y={y}
        width={width - inset * 2}
        height={height}
        fill={IQR_FILL}
        stroke={BOX_COLOR}
        strokeWidth={1.5}
        rx={2}
      />
      {/* Median line */}
      <line
        x1={x + inset}
        y1={medianY}
        x2={x + width - inset}
        y2={medianY}
        stroke={BOX_COLOR}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </g>
  );
}

/** Whisker bar (p10–p25 or p75–p90) */
function createWhiskerShape(capAtBottom: boolean) {
  return function WhiskerShape(rawProps: unknown) {
    const props = rawProps as BarShapeProps;
    const { x = 0, y = 0, width = 0, height = 0 } = props;
    if (height <= 0 || width <= 0) return null;

    const cx   = x + width / 2;
    const capW = width * 0.32;
    const capY = capAtBottom ? y + height : y;

    return (
      <g>
        {/* Whisker background fill */}
        <rect x={x + width * 0.12} y={y} width={width * 0.76} height={height} fill={WHISKER_FILL} />
        {/* Dashed center line */}
        <line
          x1={cx} y1={y} x2={cx} y2={y + height}
          stroke={WHISKER_COLOR} strokeWidth={1.5} strokeDasharray="3 2"
        />
        {/* Cap */}
        <line
          x1={cx - capW} y1={capY} x2={cx + capW} y2={capY}
          stroke={WHISKER_COLOR} strokeWidth={1.5}
        />
      </g>
    );
  };
}

const LowerWhiskerShape = createWhiskerShape(true);   // p10 cap at bottom
const UpperWhiskerShape = createWhiskerShape(false);  // p90 cap at top

// ── Tooltip ──────────────────────────────────────────────────────────────────

function BandTooltip({ active, payload }: TooltipContentProps<number, string>): React.ReactElement | null {
  if (!active || !payload?.length) return null;
  // All bars share the same x-position; pick any payload to get the data
  const entry = payload.find(p => p.dataKey === 'iqr') ?? payload[0];
  if (!entry) return null;
  const pt = entry.payload as PercentileBandPoint | undefined;
  if (!pt) return null;

  const currency = pt.currency as 'INR' | 'USD';
  const fmt = (v: number) => formatCurrency(v, currency, false);

  return (
    <ChartTooltip label={`${pt.level} (n=${pt.count})`}>
      <ChartTooltipRow label="P90"    value={fmt(pt.p90)} />
      <ChartTooltipRow label="P75"    value={fmt(pt.p75)} />
      <ChartTooltipRow label="Median" value={fmt(pt.p50)} color={BOX_COLOR} />
      <ChartTooltipRow label="P25"    value={fmt(pt.p25)} />
      <ChartTooltipRow label="P10"    value={fmt(pt.p10)} />
      <ChartTooltipDivider />
      <ChartTooltipRow label="IQR"    value={fmt(pt.p75 - pt.p25)} />
    </ChartTooltip>
  );
}

// ── Percentile labels legend ──────────────────────────────────────────────────

function BandLegend() {
  return (
    <div className="flex items-center justify-center gap-5 text-[11px] text-zinc-500 dark:text-zinc-400 mt-2 flex-wrap">
      <span className="flex items-center gap-1.5">
        <svg width="20" height="12" aria-hidden="true">
          <line x1="10" y1="0" x2="10" y2="12" stroke={WHISKER_COLOR} strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="4" y1="11" x2="16" y2="11" stroke={WHISKER_COLOR} strokeWidth="1.5" />
        </svg>
        P10 / P90 whiskers
      </span>
      <span className="flex items-center gap-1.5">
        <svg width="20" height="12" aria-hidden="true">
          <rect x="3" y="1" width="14" height="10" fill={IQR_FILL} stroke={BOX_COLOR} strokeWidth="1.5" rx="1" />
        </svg>
        P25–P75 (IQR)
      </span>
      <span className="flex items-center gap-1.5">
        <svg width="20" height="12" aria-hidden="true">
          <line x1="3" y1="6" x2="17" y2="6" stroke={BOX_COLOR} strokeWidth="3" strokeLinecap="round" />
        </svg>
        Median (P50)
      </span>
    </div>
  );
}

// ── Chart ─────────────────────────────────────────────────────────────────────

export interface PercentileBandChartProps {
  records:    FlatSalaryRecord[];
  isLoading?: boolean;
  className?: string;
}

export function PercentileBandChart({
  records,
  isLoading = false,
  className,
}: PercentileBandChartProps) {
  if (isLoading) return <ChartSkeleton {...(className ? { className } : {})} />;

  const data = aggregatePercentileBands(records);

  if (data.length === 0) {
    return (
      <EmptyState
        title="No percentile data"
        description="Not enough salary data to render percentile bands."
        {...(className ? { className } : {})}
      />
    );
  }

  const currency = (data[0]?.currency ?? 'INR') as 'INR' | 'USD';

  return (
    <div className={cn('w-full h-full flex flex-col', className)}>
      <div
        className="flex-1 min-h-0"
        role="img"
        aria-label="Total compensation percentile bands (P10/P25/median/P75/P90) by level"
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 8, right: 8, bottom: 24, left: 8 }}
            barCategoryGap="30%"
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis
              dataKey="level"
              tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tickFormatter={(v: number) => formatCurrency(v, currency, true)}
              tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }}
              tickLine={false}
              axisLine={false}
              width={56}
            />
            <Tooltip
              content={(props) => (
                <BandTooltip {...(props as Parameters<typeof BandTooltip>[0])} />
              )}
              cursor={{ fill: 'var(--color-bg-muted)', opacity: 0.4 }}
            />

            {/* Transparent base — pushes stack up to p10 */}
            <Bar dataKey="invisible" stackId="box" fill="transparent" legendType="none" />

            {/* Lower whisker: p10 → p25 */}
            <Bar
              dataKey="lowerWisk"
              stackId="box"
              shape={LowerWhiskerShape}
              legendType="none"
              name="P10–P25"
            />

            {/* IQR box with median line: p25 → p75 */}
            <Bar
              dataKey="iqr"
              stackId="box"
              shape={IQRBarShape}
              legendType="none"
              name="P25–P75 (IQR)"
            />

            {/* Upper whisker: p75 → p90 */}
            <Bar
              dataKey="upperWisk"
              stackId="box"
              shape={UpperWhiskerShape}
              legendType="none"
              name="P75–P90"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <BandLegend />
    </div>
  );
}
