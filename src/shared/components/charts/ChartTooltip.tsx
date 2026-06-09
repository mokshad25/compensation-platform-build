'use client';

import { cn } from '@/utils/cn';

// ── Shell ─────────────────────────────────────────────────────────────────────

interface ChartTooltipShellProps {
  label?:    React.ReactNode;
  children:  React.ReactNode;
  className?: string;
}

export function ChartTooltip({ label, children, className }: ChartTooltipShellProps) {
  return (
    <div
      className={cn(
        'bg-white dark:bg-zinc-900',
        'border border-zinc-200 dark:border-zinc-700',
        'rounded-md shadow-lg px-3 py-2.5 min-w-[160px]',
        className,
      )}
    >
      {label !== undefined && (
        <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-2">
          {label}
        </p>
      )}
      <div className="flex flex-col gap-1">{children}</div>
    </div>
  );
}

// ── Row ───────────────────────────────────────────────────────────────────────

interface ChartTooltipRowProps {
  label:      React.ReactNode;
  value:      React.ReactNode;
  color?:     string | undefined;
}

export function ChartTooltipRow({ label, value, color }: ChartTooltipRowProps) {
  return (
    <div className="flex items-center justify-between gap-6">
      <span className="flex items-center gap-1.5 text-[12px] text-zinc-500 dark:text-zinc-400">
        {color !== undefined && (
          <span
            className="inline-block w-2 h-2 rounded-[2px] shrink-0"
            style={{ background: color }}
            aria-hidden="true"
          />
        )}
        {label}
      </span>
      <span className="font-mono text-[12px] font-medium text-zinc-900 dark:text-zinc-100 tabular-nums">
        {value}
      </span>
    </div>
  );
}

// ── Divider ───────────────────────────────────────────────────────────────────

export function ChartTooltipDivider() {
  return <hr className="border-zinc-100 dark:border-zinc-800 my-1" />;
}
