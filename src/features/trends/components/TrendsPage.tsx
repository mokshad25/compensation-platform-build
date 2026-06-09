'use client';

import { useMemo, useState } from 'react';
import { flatRecords } from '@/lib/data';
import { cn } from '@/utils/cn';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';

const NORM_LEVELS = ['L3', 'L4', 'L5', 'L6', 'L7'] as const;
type NormLevel = typeof NORM_LEVELS[number];

const LEVEL_COLORS: Record<NormLevel, string> = {
  L3: '#60a5fa',
  L4: '#34d399',
  L5: '#f59e0b',
  L6: '#f472b6',
  L7: '#a78bfa',
};

const LEVEL_LABELS: Record<NormLevel, string> = {
  L3: 'L3 Junior',
  L4: 'L4 Mid',
  L5: 'L5 Senior',
  L6: 'L6 Staff',
  L7: 'L7 Principal',
};

type MetricKey = 'total_compensation' | 'base_salary' | 'annual_bonus' | 'stock_value_annual';
const METRICS: { key: MetricKey; label: string }[] = [
  { key: 'total_compensation',  label: 'Total Comp' },
  { key: 'base_salary',         label: 'Base Salary' },
  { key: 'annual_bonus',        label: 'Bonus' },
  { key: 'stock_value_annual',  label: 'Equity' },
];

function fmtCrLakh(val: number): string {
  if (val >= 1_00_00_000) return `₹${(val / 1_00_00_000).toFixed(1)}Cr`;
  if (val >= 1_00_000)    return `₹${(val / 1_00_000).toFixed(0)}L`;
  return `₹${val.toLocaleString('en-IN')}`;
}

export function TrendsPage() {
  const [metric, setMetric] = useState<MetricKey>('total_compensation');
  const [activeLevels, setActiveLevels] = useState<Set<NormLevel>>(new Set(NORM_LEVELS));

  const toggleLevel = (l: NormLevel) => {
    setActiveLevels((prev) => {
      const next = new Set(prev);
      if (next.has(l)) { if (next.size > 1) next.delete(l); }
      else next.add(l);
      return next;
    });
  };

  // Build chart data: group INR records by year → level → median TC
  const chartData = useMemo(() => {
    const inrRecords = flatRecords.filter((r) => r.currency === 'INR');

    // Get sorted unique years
    const years = [...new Set(inrRecords.map((r) => new Date(r.reported_at).getFullYear()))]
      .sort((a, b) => a - b);

    return years.map((year) => {
      const yearRecords = inrRecords.filter((r) => new Date(r.reported_at).getFullYear() === year);
      const row: Record<string, number | string> = { year: String(year) };

      for (const level of NORM_LEVELS) {
        const lvlRecords = yearRecords.filter((r) => r.normalised_level === level);
        if (lvlRecords.length === 0) continue;
        const vals = lvlRecords.map((r) => r[metric] as number).sort((a, b) => a - b);
        row[level] = vals[Math.floor(vals.length / 2)] ?? 0;
      }
      return row;
    });
  }, [metric]);

  // Summary stats — latest year medians
  const latestYear = chartData.at(-1);

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Compensation Trends</h1>
        <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-1">
          Median compensation over time for Indian tech (INR only).
        </p>
      </div>

      {/* Summary cards */}
      {latestYear && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
          {NORM_LEVELS.filter((l) => latestYear[l] !== undefined).map((level) => (
            <div
              key={level}
              className={cn(
                'p-4 rounded-xl border transition-all cursor-pointer',
                activeLevels.has(level)
                  ? 'border-transparent bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900'
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950',
              )}
              onClick={() => toggleLevel(level)}
              role="checkbox"
              aria-checked={activeLevels.has(level)}
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggleLevel(level); } }}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: LEVEL_COLORS[level] }}
                />
                <span className={cn('text-[11px] font-semibold uppercase tracking-wide', activeLevels.has(level) ? 'text-zinc-400 dark:text-zinc-600' : 'text-zinc-400')}>
                  {level}
                </span>
              </div>
              <p className={cn('text-[15px] font-bold font-mono tabular-nums', activeLevels.has(level) ? 'text-white dark:text-zinc-900' : 'text-zinc-900 dark:text-zinc-100')}>
                {fmtCrLakh(Number(latestYear[level] ?? 0))}
              </p>
              <p className={cn('text-[10px] mt-0.5', activeLevels.has(level) ? 'text-zinc-400 dark:text-zinc-500' : 'text-zinc-400')}>
                {LEVEL_LABELS[level]}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Metric tabs */}
      <div className="flex gap-1 mb-5 p-1 bg-zinc-100 dark:bg-zinc-900 rounded-lg w-fit">
        {METRICS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setMetric(key)}
            className={cn(
              'px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors',
              metric === key
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 md:p-6">
        <ResponsiveContainer width="100%" height={360}>
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-zinc-100 dark:text-zinc-800" />
            <XAxis
              dataKey="year"
              tick={{ fontSize: 11, fill: 'currentColor' }}
              className="text-zinc-500 dark:text-zinc-400"
            />
            <YAxis
              tickFormatter={fmtCrLakh}
              tick={{ fontSize: 11, fill: 'currentColor' }}
              className="text-zinc-500 dark:text-zinc-400"
              width={60}
            />
            <Tooltip
              formatter={(value) => [typeof value === 'number' ? fmtCrLakh(value) : String(value), '']}
              contentStyle={{
                background: 'var(--color-bg-muted)',
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Legend
              formatter={(value: string) => LEVEL_LABELS[value as NormLevel] ?? value}
              wrapperStyle={{ fontSize: '11px' }}
            />
            {NORM_LEVELS.filter((l) => activeLevels.has(l)).map((level) => (
              <Line
                key={level}
                type="monotone"
                dataKey={level}
                stroke={LEVEL_COLORS[level]}
                strokeWidth={2}
                dot={{ r: 4, fill: LEVEL_COLORS[level] }}
                activeDot={{ r: 6 }}
                connectNulls
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 text-[11px] text-zinc-400 dark:text-zinc-500">
        Based on {flatRecords.filter((r) => r.currency === 'INR').length} INR salary reports. Click level cards to show/hide lines.
      </p>
    </div>
  );
}
