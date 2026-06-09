'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, Cell,
} from 'recharts';
import type { TooltipContentProps } from 'recharts';
import type { FlatSalaryRecord } from '@/lib/data/transforms';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/lib/data/dataUtils';
import { ChartTooltip, ChartTooltipRow, ChartTooltipDivider } from './ChartTooltip';
import { ChartSkeleton } from './ChartSkeleton';
import { EmptyState } from '@/shared/components/feedback/EmptyState';
import { aggregateLevelBreakdown, type LevelBreakdown } from './chart-utils';
import { CHART_COLORS } from './chart-colors';

// ── SVG pattern defs (accessibility: don't rely on color alone) ───────────────

function ChartPatternDefs() {
  return (
    <defs>
      {/* Base: solid — no pattern needed */}
      {/* Bonus: diagonal lines */}
      <pattern id="pattern-bonus" patternUnits="userSpaceOnUse" width="6" height="6">
        <rect width="6" height="6" fill={CHART_COLORS.bonus} />
        <line x1="0" y1="6" x2="6" y2="0" stroke="rgba(0,0,0,0.15)" strokeWidth="1" />
      </pattern>
      {/* Stock: crosshatch */}
      <pattern id="pattern-stock" patternUnits="userSpaceOnUse" width="6" height="6">
        <rect width="6" height="6" fill={CHART_COLORS.stock} />
        <line x1="0" y1="3" x2="6" y2="3" stroke="rgba(0,0,0,0.12)" strokeWidth="1" />
        <line x1="3" y1="0" x2="3" y2="6" stroke="rgba(0,0,0,0.12)" strokeWidth="1" />
      </pattern>
    </defs>
  );
}

// ── Tooltip ──────────────────────────────────────────────────────────────────

interface BreakdownTooltipProps extends TooltipContentProps<number, string> {
  activeLevel?: string | undefined;
}

function BreakdownTooltip({ active, payload, label, activeLevel }: BreakdownTooltipProps) {
  if (!active || !payload?.length) return null;
  const currency = (payload[0]?.payload as LevelBreakdown | undefined)?.currency ?? 'INR';
  const isActive = label === activeLevel;

  const rows = [
    { key: 'Base',  color: CHART_COLORS.base,  dataKey: 'base'  },
    { key: 'Bonus', color: CHART_COLORS.bonus, dataKey: 'bonus' },
    { key: 'Stock', color: CHART_COLORS.stock, dataKey: 'stock' },
  ];

  const total = payload.reduce((s, p) => s + ((p.value as number | undefined) ?? 0), 0);

  return (
    <ChartTooltip label={`${String(label)}${isActive ? ' (selected)' : ''}`}>
      {rows.map(row => {
        const entry = payload.find(p => p.dataKey === row.dataKey);
        const val   = (entry?.value as number | undefined) ?? 0;
        return (
          <ChartTooltipRow
            key={row.key}
            label={row.key}
            value={formatCurrency(val, currency as 'INR' | 'USD', false)}
            color={row.color}
          />
        );
      })}
      <ChartTooltipDivider />
      <ChartTooltipRow
        label="Total TC"
        value={formatCurrency(total, currency as 'INR' | 'USD', false)}
      />
    </ChartTooltip>
  );
}

// ── Custom legend ────────────────────────────────────────────────────────────

function CompLegend() {
  const items = [
    { label: 'Base salary',          color: CHART_COLORS.base,  desc: 'solid'    },
    { label: 'Target bonus',         color: CHART_COLORS.bonus, desc: 'diagonal' },
    { label: 'Stock (annualised)',    color: CHART_COLORS.stock, desc: 'grid'     },
  ];
  return (
    <div className="flex items-center gap-4 justify-center flex-wrap text-[11px] text-zinc-500 dark:text-zinc-400 mt-2">
      {items.map(({ label, color, desc }) => (
        <span key={label} className="flex items-center gap-1.5">
          <span
            className="inline-block w-3 h-3 rounded-[2px] shrink-0"
            style={{ background: color }}
            aria-label={`${label} (${desc} pattern)`}
          />
          {label}
        </span>
      ))}
    </div>
  );
}

// ── Chart ─────────────────────────────────────────────────────────────────────

export interface CompBreakdownChartProps {
  records:       FlatSalaryRecord[];
  activeLevel?:  string;
  onLevelClick?: (level: string) => void;
  isLoading?:    boolean;
  className?:    string;
}

export function CompBreakdownChart({
  records,
  activeLevel,
  onLevelClick,
  isLoading = false,
  className,
}: CompBreakdownChartProps) {
  if (isLoading) return <ChartSkeleton {...(className ? { className } : {})} />;

  const data = aggregateLevelBreakdown(records);

  if (data.length === 0) {
    return (
      <EmptyState
        title="No level data"
        description="Not enough salary data to show a compensation breakdown."
        {...(className ? { className } : {})}
      />
    );
  }

  const currency = (data[0]?.currency ?? 'INR') as 'INR' | 'USD';

  const handleClick = (entry: { activeLabel?: unknown }) => {
    const lvl = entry.activeLabel as string | undefined;
    if (lvl && onLevelClick) onLevelClick(lvl);
  };

  return (
    <div className={cn('w-full h-full flex flex-col', className)}>
      <div
        className="flex-1 min-h-0"
        role="img"
        aria-label="Compensation breakdown by level — stacked base, bonus, and stock"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, bottom: 24, left: 8 }}
            barCategoryGap="25%"
            onClick={handleClick}
            {...(onLevelClick ? { style: { cursor: 'pointer' } } : {})}
          >
            <ChartPatternDefs />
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
                <BreakdownTooltip
                  {...(props as Parameters<typeof BreakdownTooltip>[0])}
                  {...(activeLevel !== undefined ? { activeLevel } : {})}
                />
              )}
              cursor={{ fill: 'var(--color-bg-muted)', opacity: 0.6 }}
            />
            <Legend content={<span />} /> {/* suppress default legend; we render below */}

            <Bar dataKey="base"  stackId="comp" name="Base salary"       radius={[0, 0, 0, 0]}>
              {data.map((entry, i) => (
                <Cell
                  key={`base-${i}`}
                  fill={CHART_COLORS.base}
                  opacity={activeLevel && entry.level !== activeLevel ? 0.4 : 1}
                />
              ))}
            </Bar>

            <Bar dataKey="bonus" stackId="comp" name="Target bonus"      radius={[0, 0, 0, 0]}>
              {data.map((entry, i) => (
                <Cell
                  key={`bonus-${i}`}
                  fill={`url(#pattern-bonus)`}
                  opacity={activeLevel && entry.level !== activeLevel ? 0.4 : 1}
                />
              ))}
            </Bar>

            <Bar dataKey="stock" stackId="comp" name="Stock (annualised)" radius={[3, 3, 0, 0]}>
              {data.map((entry, i) => (
                <Cell
                  key={`stock-${i}`}
                  fill={`url(#pattern-stock)`}
                  opacity={activeLevel && entry.level !== activeLevel ? 0.4 : 1}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <CompLegend />
    </div>
  );
}
