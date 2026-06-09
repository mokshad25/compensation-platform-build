'use client';

import { cn } from '@/utils/cn';

function Sk({ w, h = 'h-3', className }: { w?: string; h?: string; className?: string }) {
  return <span className={cn('block rounded bg-zinc-200 dark:bg-zinc-700 animate-pulse', h, w, className)} />;
}

function MetricCardSk() {
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 px-5 py-4">
      <Sk w="w-16" h="h-2.5" className="mb-2" />
      <Sk w="w-24" h="h-6" className="mb-1.5" />
      <Sk w="w-12" h="h-2" />
    </div>
  );
}

export function CompanyProfileSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('min-h-screen bg-white dark:bg-zinc-950', className)} role="status" aria-label="Loading company profile">
      {/* Mobile tab row skeleton */}
      <div className="lg:hidden border-b border-zinc-200 dark:border-zinc-800 px-4 py-3 flex gap-4 overflow-hidden">
        {[64, 80, 72, 88].map((w) => (
          <Sk key={w} w={`w-[${w}px]`} h="h-4" className="shrink-0 animate-pulse" />
        ))}
      </div>

      <div className="flex">
        {/* Sidebar skeleton (desktop) */}
        <aside className="hidden lg:block w-48 shrink-0 border-r border-zinc-200 dark:border-zinc-800 sticky top-0 h-screen pt-8 px-4 space-y-4">
          {[56, 72, 64, 80, 68].map((w) => (
            <Sk key={w} w={`w-[${w}px]`} h="h-3" />
          ))}
        </aside>

        <div className="flex-1 px-4 md:px-6 py-6 space-y-10">
          {/* Hero header */}
          <div className="flex items-start gap-4">
            <Sk w="w-16" h="h-16" className="rounded-2xl shrink-0" />
            <div className="flex flex-col gap-2 pt-1 flex-1">
              <Sk w="w-40" h="h-6" />
              <Sk w="w-56" h="h-3" />
              <Sk w="w-32" h="h-3" />
            </div>
          </div>

          {/* Metrics bento grid — 4 cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[1,2,3,4].map((i) => <MetricCardSk key={i} />)}
          </div>

          {/* Compensation section */}
          <div>
            <Sk w="w-40" h="h-5" className="mb-4" />
            {/* Level tabs */}
            <div className="flex gap-2 mb-6">
              {[1,2,3,4].map((i) => (
                <Sk key={i} w="w-12" h="h-8" className="rounded-lg" />
              ))}
            </div>
            {/* Percentile bar */}
            <Sk w="w-full" h="h-14" className="rounded-xl mb-4" />
            {/* Mini metric cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[1,2,3,4].map((i) => <MetricCardSk key={i} />)}
            </div>
          </div>

          {/* Chart section */}
          <div>
            <Sk w="w-36" h="h-5" className="mb-4" />
            <Sk w="w-full" h="h-52" className="rounded-xl" />
          </div>

          {/* Recent reports table */}
          <div>
            <Sk w="w-32" h="h-5" className="mb-4" />
            <div className="space-y-2">
              {[1,2,3,4,5].map((i) => (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-zinc-100 dark:border-zinc-800">
                  <Sk w="w-16" h="h-3" />
                  <Sk w="w-24" h="h-3" className="ml-4" />
                  <Sk w="w-20" h="h-3" className="ml-auto" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
