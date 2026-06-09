'use client';

import { cn } from '@/utils/cn';

function Sk({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'block rounded bg-zinc-200 dark:bg-zinc-700 animate-pulse',
        className,
      )}
    />
  );
}

function SkRow() {
  return (
    <tr className="border-b border-zinc-100 dark:border-zinc-800">
      {/* Company */}
      <td className="py-3 px-4">
        <div className="flex items-center gap-2.5">
          <Sk className="w-7 h-7 rounded-md shrink-0" />
          <div className="flex flex-col gap-1.5">
            <Sk className="w-24 h-3" />
            <Sk className="w-14 h-2.5" />
          </div>
        </div>
      </td>
      {/* Role */}
      <td className="py-3 px-4">
        <div className="flex flex-col gap-1.5">
          <Sk className="w-16 h-5 rounded-full" />
          <Sk className="w-28 h-2.5" />
        </div>
      </td>
      {/* Location */}
      <td className="py-3 px-4">
        <Sk className="w-20 h-3" />
      </td>
      {/* Base */}
      <td className="py-3 px-4">
        <Sk className="w-16 h-3" />
      </td>
      {/* Bonus */}
      <td className="py-3 px-4">
        <div className="flex flex-col gap-1.5">
          <Sk className="w-14 h-3" />
          <Sk className="w-8 h-2.5" />
        </div>
      </td>
      {/* Equity */}
      <td className="py-3 px-4">
        <Sk className="w-14 h-3" />
      </td>
      {/* Total Comp */}
      <td className="py-3 px-4">
        <Sk className="w-20 h-3.5" />
      </td>
      {/* YOE */}
      <td className="py-3 px-4">
        <Sk className="w-8 h-3" />
      </td>
      {/* Date */}
      <td className="py-3 px-4">
        <Sk className="w-14 h-3" />
      </td>
    </tr>
  );
}

export function ExplorerSkeleton() {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[900px] text-sm border-collapse">
        <thead>
          <tr className="border-b-2 border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900">
            <th className="py-2.5 px-4 text-left">
              <Sk className="w-20 h-3" />
            </th>
            <th className="py-2.5 px-4 text-left">
              <Sk className="w-24 h-3" />
            </th>
            <th className="py-2.5 px-4 text-left">
              <Sk className="w-16 h-3" />
            </th>
            <th className="py-2.5 px-4 text-right">
              <Sk className="w-20 h-3 ml-auto" />
            </th>
            <th className="py-2.5 px-4 text-right">
              <Sk className="w-16 h-3 ml-auto" />
            </th>
            <th className="py-2.5 px-4 text-right">
              <Sk className="w-18 h-3 ml-auto" />
            </th>
            <th className="py-2.5 px-4 text-right">
              <Sk className="w-28 h-3 ml-auto" />
            </th>
            <th className="py-2.5 px-4 text-right">
              <Sk className="w-12 h-3 ml-auto" />
            </th>
            <th className="py-2.5 px-4 text-right">
              <Sk className="w-20 h-3 ml-auto" />
            </th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 10 }, (_, i) => <SkRow key={i} />)}
        </tbody>
      </table>
    </div>
  );
}
