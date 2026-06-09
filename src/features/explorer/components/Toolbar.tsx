'use client';

import { useRef, useState } from 'react';
import { Search, X, Columns3, Check } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button } from '@/design-system/primitives/Button';
import type { Column } from '@tanstack/react-table';
import type { FlatSalaryRecord } from '@/lib/data/transforms';

const COLUMN_LABELS: Record<string, string> = {
  company:              'Company',
  role:                 'Role / Level',
  location:             'Location',
  base_salary:          'Base Salary',
  bonus:                'Bonus',
  stock_value_annual:   'Equity / Stock',
  total_compensation:   'Total Comp',
  yoe:                  'YOE',
  reported_at:          'Reported Date',
};

interface ToolbarProps {
  searchInput: string;
  onSearchChange: (value: string) => void;
  totalCount: number;
  filteredCount: number;
  pageSize: number;
  onPageSizeChange: (ps: number) => void;
  columns: Column<FlatSalaryRecord, unknown>[];
}

const PAGE_SIZE_OPTIONS = [25, 50, 100] as const;

export function Toolbar({
  searchInput,
  onSearchChange,
  totalCount,
  filteredCount,
  pageSize,
  onPageSizeChange,
  columns,
}: ToolbarProps) {
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const colMenuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const hasSearch = searchInput.length > 0;

  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
      {/* Search */}
      <div className="relative flex-1 max-w-sm">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search company, role, location…"
          className={cn(
            'w-full h-8 pl-8 pr-8 text-sm border rounded-[5px] bg-white dark:bg-zinc-900',
            'border-zinc-200 dark:border-zinc-700',
            'text-zinc-900 dark:text-zinc-100',
            'placeholder:text-zinc-400 dark:placeholder:text-zinc-600',
            'focus:outline-none focus:ring-2 focus:ring-[#00236f]/20 focus:border-[#00236f]',
            'transition-colors duration-150',
          )}
        />
        {hasSearch && (
          <button
            type="button"
            onClick={() => { onSearchChange(''); inputRef.current?.focus(); }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition-colors"
            aria-label="Clear search"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Result count */}
      <span className="text-[12px] text-zinc-400 dark:text-zinc-500 shrink-0 tabular-nums">
        {filteredCount === totalCount
          ? `${totalCount.toLocaleString()} entries`
          : `${filteredCount.toLocaleString()} of ${totalCount.toLocaleString()}`}
      </span>

      <div className="ml-auto flex items-center gap-2">
        {/* Page size */}
        <div className="flex items-center gap-1.5">
          <span className="text-[12px] text-zinc-400 shrink-0">Rows</span>
          <div className="flex gap-0.5">
            {PAGE_SIZE_OPTIONS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => onPageSizeChange(n)}
                className={cn(
                  'h-7 px-2 text-xs rounded-[4px] font-medium transition-colors duration-100',
                  n === pageSize
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                    : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800',
                )}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Column visibility */}
        <div className="relative" ref={colMenuRef}>
          <Button
            variant="secondary"
            size="sm"
            iconLeft={<Columns3 size={13} />}
            onClick={() => setColMenuOpen((o) => !o)}
            aria-expanded={colMenuOpen}
            aria-haspopup="listbox"
          >
            Columns
          </Button>
          {colMenuOpen && (
            <>
              {/* Backdrop */}
              <div
                className="fixed inset-0 z-10"
                onClick={() => setColMenuOpen(false)}
                aria-hidden="true"
              />
              <div className="absolute right-0 top-full mt-1 z-20 w-48 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-[6px] shadow-lg py-1">
                {columns
                  .filter((col) => col.id !== 'actions' && col.getCanHide())
                  .map((col) => {
                    const label = COLUMN_LABELS[col.id] ?? col.id;
                    const visible = col.getIsVisible();
                    return (
                      <button
                        key={col.id}
                        type="button"
                        role="option"
                        aria-selected={visible}
                        onClick={() => col.toggleVisibility(!visible)}
                        className="flex items-center gap-2.5 w-full px-3 py-2 text-[13px] hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition-colors"
                      >
                        <span
                          className={cn(
                            'flex items-center justify-center w-4 h-4 rounded border transition-colors',
                            visible
                              ? 'bg-[#00236f] border-[#00236f] text-white'
                              : 'border-zinc-300 dark:border-zinc-600',
                          )}
                        >
                          {visible && <Check size={10} strokeWidth={3} />}
                        </span>
                        {label}
                      </button>
                    );
                  })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
