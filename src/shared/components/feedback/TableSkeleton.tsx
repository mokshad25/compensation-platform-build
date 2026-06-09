'use client';

import { cn } from '@/utils/cn';

function Sk({ w, h = 'h-3', className }: { w: string; h?: string; className?: string }) {
  return <span className={cn('block rounded bg-zinc-200 dark:bg-zinc-700 animate-pulse', h, w, className)} />;
}

/** Mirrors actual SalaryTable column widths and proportions */
function SkRow({ delay }: { delay: number }) {
  return (
    <tr
      className="border-b border-zinc-100 dark:border-zinc-800"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Company — logo + name + badge */}
      <td className="py-3 px-2 md:px-4">
        <div className="flex items-center gap-2">
          <Sk w="w-7" h="h-7" className="rounded-lg shrink-0" />
          <div className="flex flex-col gap-1.5 min-w-0">
            <Sk w="w-20 md:w-28" />
            <Sk w="w-12 md:w-16" h="h-2" />
          </div>
        </div>
      </td>
      {/* Role / Level — badge + subtitle */}
      <td className="py-3 px-2 md:px-4">
        <div className="flex flex-col gap-1.5">
          <Sk w="w-12" h="h-5" className="rounded-full" />
          <Sk w="w-24 md:w-32" h="h-2" />
        </div>
      </td>
      {/* Location — hidden on mobile */}
      <td className="py-3 px-2 md:px-4 hidden md:table-cell">
        <Sk w="w-20" />
      </td>
      {/* Base — hidden on mobile */}
      <td className="py-3 px-2 md:px-4 hidden md:table-cell text-right">
        <Sk w="w-16 ml-auto" />
      </td>
      {/* Bonus — hidden on mobile */}
      <td className="py-3 px-2 md:px-4 hidden md:table-cell text-right">
        <div className="flex flex-col gap-1.5 items-end">
          <Sk w="w-14" />
          <Sk w="w-8" h="h-2" />
        </div>
      </td>
      {/* Equity — hidden on mobile */}
      <td className="py-3 px-2 md:px-4 hidden md:table-cell text-right">
        <Sk w="w-14 ml-auto" />
      </td>
      {/* Total Comp */}
      <td className="py-3 px-2 md:px-4 text-right">
        <Sk w="w-16 md:w-20 ml-auto" h="h-4" />
      </td>
      {/* YOE — hidden on mobile */}
      <td className="py-3 px-2 md:px-4 hidden md:table-cell text-right">
        <Sk w="w-8 ml-auto" />
      </td>
      {/* Date — hidden on mobile */}
      <td className="py-3 px-2 md:px-4 hidden md:table-cell text-right">
        <Sk w="w-14 ml-auto" />
      </td>
    </tr>
  );
}

interface TableSkeletonProps {
  rows?: number;
  className?: string;
}

export function TableSkeleton({ rows = 8, className }: TableSkeletonProps) {
  return (
    <div
      className={cn('w-full rounded-[8px] border border-zinc-200 dark:border-zinc-800 overflow-hidden', className)}
      role="status"
      aria-label="Loading salary data"
    >
      {/* Toolbar skeleton */}
      <div className="flex items-center gap-3 px-3 py-2.5 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
        <Sk w="w-40 md:w-52" h="h-8" className="rounded-lg" />
        <Sk w="w-24" h="h-3" className="hidden md:block" />
        <div className="ml-auto flex items-center gap-2">
          <Sk w="w-8" h="h-7" className="rounded-md" />
          <Sk w="w-8" h="h-7" className="rounded-md" />
          <Sk w="w-8" h="h-7" className="rounded-md" />
          <Sk w="w-8" h="h-7" className="rounded-md" />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[320px] md:min-w-[920px] text-sm border-collapse">
          <thead className="bg-zinc-50 dark:bg-zinc-900 border-b-2 border-zinc-200 dark:border-zinc-700">
            <tr>
              <th className="py-2.5 px-2 md:px-4 text-left"><Sk w="w-20" /></th>
              <th className="py-2.5 px-2 md:px-4 text-left"><Sk w="w-24" /></th>
              <th className="py-2.5 px-2 md:px-4 text-left hidden md:table-cell"><Sk w="w-16" /></th>
              <th className="py-2.5 px-2 md:px-4 text-right hidden md:table-cell"><Sk w="w-16 ml-auto" /></th>
              <th className="py-2.5 px-2 md:px-4 text-right hidden md:table-cell"><Sk w="w-14 ml-auto" /></th>
              <th className="py-2.5 px-2 md:px-4 text-right hidden md:table-cell"><Sk w="w-14 ml-auto" /></th>
              <th className="py-2.5 px-2 md:px-4 text-right"><Sk w="w-24 ml-auto" /></th>
              <th className="py-2.5 px-2 md:px-4 text-right hidden md:table-cell"><Sk w="w-8 ml-auto" /></th>
              <th className="py-2.5 px-2 md:px-4 text-right hidden md:table-cell"><Sk w="w-16 ml-auto" /></th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, i) => <SkRow key={i} delay={i * 30} />)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
