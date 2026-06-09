'use client';

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import type { TooltipContentProps } from 'recharts';
import type { FlatSalaryRecord } from '@/lib/data/transforms';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/lib/data/dataUtils';
import { ChartTooltip, ChartTooltipRow } from './ChartTooltip';
import { ChartSkeleton } from './ChartSkeleton';
import { EmptyState } from '@/shared/components/feedback/EmptyState';
import { aggregateLevelProgression } from './chart-utils';
import { CHART_COLORS } from './chart-colors';

// ── Tooltip ──────────────────────────────────────────────────────────────────

interface ProgressionTooltipProps extends TooltipContentProps<number, string> {
  companySlugs: string[];
  companyNames: Record<string, string>;
  currency:     'INR' | 'USD';
}

function ProgressionTooltip({
  active, payload, label,
  companySlugs, companyNames, currency,
}: ProgressionTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <ChartTooltip label={String(label)}>
      {companySlugs.map((slug, i) => {
        const entry = payload.find(p => p.dataKey === slug);
        if (!entry || entry.value === undefined) return null;
        const color = CHART_COLORS.company[i % CHART_COLORS.company.length] ?? CHART_COLORS.company[0];
        return (
          <ChartTooltipRow
            key={slug}
            label={companyNames[slug] ?? slug}
            value={formatCurrency(entry.value as number, currency, true)}
            color={color}
          />
        );
      })}
    </ChartTooltip>
  );
}

// ── Custom legend ─────────────────────────────────────────────────────────────

interface ProgressionLegendProps {
  companySlugs: string[];
  companyNames: Record<string, string>;
}

function ProgressionLegend({ companySlugs, companyNames }: ProgressionLegendProps) {
  return (
    <div className="flex items-center gap-4 justify-center flex-wrap text-[11px] text-zinc-500 dark:text-zinc-400 mt-2">
      {companySlugs.map((slug, i) => {
        const color = CHART_COLORS.company[i % CHART_COLORS.company.length] ?? CHART_COLORS.company[0];
        const dash  = CHART_COLORS.companyDash[i % CHART_COLORS.companyDash.length] ?? '0';
        return (
          <span key={slug} className="flex items-center gap-1.5">
            {/* Mini SVG line with correct dash pattern */}
            <svg width="20" height="8" aria-hidden="true">
              <line
                x1="0" y1="4" x2="20" y2="4"
                stroke={color}
                strokeWidth="2"
                strokeDasharray={dash}
              />
              <circle cx="10" cy="4" r="3" fill={color} stroke="white" strokeWidth="1.5" />
            </svg>
            {companyNames[slug] ?? slug}
          </span>
        );
      })}
    </div>
  );
}

// ── Chart ─────────────────────────────────────────────────────────────────────

export interface CompanyDataset {
  slug:    string;
  name:    string;
  records: FlatSalaryRecord[];
}

export interface LevelProgressionChartProps {
  companies:  CompanyDataset[];
  currency?:  'INR' | 'USD';
  isLoading?: boolean;
  className?: string;
}

export function LevelProgressionChart({
  companies,
  currency = 'INR',
  isLoading = false,
  className,
}: LevelProgressionChartProps) {
  if (isLoading) return <ChartSkeleton {...(className ? { className } : {})} />;
  if (companies.length === 0) {
    return (
      <EmptyState
        title="No companies selected"
        description="Select companies above to compare level progressions."
        {...(className ? { className } : {})}
      />
    );
  }

  const slugs    = companies.map(c => c.slug);
  const nameMap  = Object.fromEntries(companies.map(c => [c.slug, c.name]));
  const allRecs  = companies.flatMap(c => c.records);
  const data     = aggregateLevelProgression(slugs, allRecs);

  const hasData  = data.some(pt => slugs.some(s => pt[s] !== undefined));
  if (!hasData) {
    return (
      <EmptyState
        title="No progression data"
        description="Not enough data across levels for the selected companies."
        {...(className ? { className } : {})}
      />
    );
  }

  return (
    <div className={cn('w-full h-full flex flex-col', className)}>
      <div
        className="flex-1 min-h-0"
        role="img"
        aria-label="Total compensation progression across levels by company"
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 24, left: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis
              dataKey="levelLabel"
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
                <ProgressionTooltip
                  {...(props as Parameters<typeof ProgressionTooltip>[0])}
                  companySlugs={slugs}
                  companyNames={nameMap}
                  currency={currency}
                />
              )}
            />
            {/* Suppress default Recharts legend — we render our own below */}
            <Legend content={() => null} />

            {slugs.map((slug, i) => {
              const color = CHART_COLORS.company[i % CHART_COLORS.company.length] ?? CHART_COLORS.company[0];
              const dash  = CHART_COLORS.companyDash[i % CHART_COLORS.companyDash.length] ?? '0';
              return (
                <Line
                  key={slug}
                  type="monotone"
                  dataKey={slug}
                  name={nameMap[slug] ?? slug}
                  stroke={color}
                  strokeWidth={2}
                  {...(dash !== '0' ? { strokeDasharray: dash } : {})}
                  connectNulls
                  dot={{ r: 4, stroke: 'white', strokeWidth: 2, fill: color }}
                  activeDot={{ r: 6, stroke: 'white', strokeWidth: 2, fill: color }}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <ProgressionLegend companySlugs={slugs} companyNames={nameMap} />
    </div>
  );
}
