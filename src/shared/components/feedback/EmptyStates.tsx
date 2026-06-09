'use client';

import Link from 'next/link';
import { SlidersHorizontal, GitCompareArrows, Building2, PlusCircle } from 'lucide-react';
import { cn } from '@/utils/cn';

/* ── Shared shell ───────────────────────────────────────────────────── */

function EmptyShell({
  icon: Icon,
  iconBg,
  title,
  body,
  actions,
  className,
}: {
  icon: React.ElementType;
  iconBg: string;
  title: string;
  body: string;
  actions?: React.ReactNode;
  className?: string | undefined;
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-20 px-6 text-center', className)}>
      <div className={cn('w-16 h-16 rounded-2xl flex items-center justify-center mb-5 relative', iconBg)}>
        <Icon size={28} strokeWidth={1.4} className="text-inherit" aria-hidden="true" />
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <span className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full bg-zinc-200 dark:bg-zinc-700" />
      </div>
      <h3 className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-100 mb-2">{title}</h3>
      <p className="text-[13px] text-zinc-500 dark:text-zinc-400 max-w-[320px] leading-relaxed mb-6">{body}</p>
      {actions}
    </div>
  );
}

/* ── No filter results ──────────────────────────────────────────────── */

export function NoFilterResults({
  onClearFilters,
  className,
}: {
  onClearFilters?: () => void;
  className?: string;
}) {
  return (
    <EmptyShell
      icon={SlidersHorizontal}
      iconBg="bg-amber-50 dark:bg-amber-950/30 text-amber-500 dark:text-amber-400"
      title="No matching records"
      body="Your active filters didn't match any salary data. Try broadening your search — remove a company, level, or location filter."
      className={className}
      actions={
        onClearFilters ? (
          <button
            onClick={onClearFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[13px] font-semibold hover:bg-zinc-700 dark:hover:bg-zinc-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Clear all filters
          </button>
        ) : null
      }
    />
  );
}

/* ── Empty comparison ───────────────────────────────────────────────── */

export function EmptyComparison({ className }: { className?: string }) {
  const steps = [
    { n: '1', text: 'Go to the Salary Explorer' },
    { n: '2', text: 'Find a role you want to compare' },
    { n: '3', text: 'Click the ⊕ icon on that row' },
    { n: '4', text: 'Add up to 4 roles, then come back' },
  ];

  return (
    <div className={cn('flex flex-col items-center justify-center py-20 px-6 text-center', className)}>
      <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center mb-5 relative">
        <GitCompareArrows size={28} strokeWidth={1.4} className="text-blue-500 dark:text-blue-400" aria-hidden="true" />
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-blue-100 dark:bg-blue-900" />
        <span className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full bg-blue-100 dark:bg-blue-900" />
      </div>
      <h3 className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
        Nothing to compare yet
      </h3>
      <p className="text-[13px] text-zinc-500 dark:text-zinc-400 max-w-[300px] leading-relaxed mb-6">
        Add roles from the Explorer to see a side-by-side salary breakdown.
      </p>
      {/* Step list */}
      <ol className="flex flex-col gap-2.5 mb-7 text-left max-w-[260px] w-full">
        {steps.map((s) => (
          <li key={s.n} className="flex items-center gap-3">
            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
              {s.n}
            </span>
            <span className="text-[12px] text-zinc-600 dark:text-zinc-400">{s.text}</span>
          </li>
        ))}
      </ol>
      <Link
        href="/explorer"
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <PlusCircle size={14} aria-hidden="true" />
        Open Explorer
      </Link>
    </div>
  );
}

/* ── No company data ────────────────────────────────────────────────── */

export function NoCompanyData({
  companyName,
  className,
}: {
  companyName?: string;
  className?: string;
}) {
  return (
    <EmptyShell
      icon={Building2}
      iconBg="bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500"
      title={companyName ? `No data for ${companyName}` : 'No company data'}
      body="We don't have enough verified reports for this section yet. Data appears once at least 3 anonymised submissions are received."
      className={className}
      actions={
        <div className="flex flex-col items-center gap-2">
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">Have data to share?</p>
          <button
            disabled
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 text-[13px] font-medium text-zinc-400 dark:text-zinc-500 cursor-not-allowed"
            title="Contribute feature coming soon"
          >
            Contribute a report
            <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-500 ml-1">Soon</span>
          </button>
        </div>
      }
    />
  );
}
