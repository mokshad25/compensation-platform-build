'use client';

import { cn } from '@/utils/cn';

// Deterministic heights to avoid SSR/hydration mismatch
const BAR_HEIGHTS = [35, 55, 70, 85, 62, 45, 78, 90, 68, 40];

export function ChartSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn('w-full h-full min-h-[200px] flex flex-col gap-2 p-4 animate-pulse', className)}
      role="status"
      aria-label="Loading chart"
    >
      {/* Y-axis labels */}
      <div className="flex gap-3 flex-1">
        <div className="flex flex-col justify-between pb-5 shrink-0">
          {[60, 50, 40, 30, 20, 10].map(w => (
            <div key={w} className="h-2 rounded bg-zinc-100 dark:bg-zinc-800" style={{ width: w }} />
          ))}
        </div>
        {/* Chart area */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1 flex items-end gap-1.5 border-l border-b border-zinc-100 dark:border-zinc-800 pb-0 pl-1">
            {BAR_HEIGHTS.map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-sm bg-zinc-100 dark:bg-zinc-800"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          {/* X-axis labels */}
          <div className="flex gap-1.5 pl-1 mt-2">
            {BAR_HEIGHTS.map((_, i) => (
              <div key={i} className="flex-1 h-2 rounded bg-zinc-100 dark:bg-zinc-800" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
