'use client';

/**
 * Table — Data table with sortable headers, loading skeleton, and empty state.
 *
 * @example
 * const columns: Column<CompRecord>[] = [
 *   { key: 'company', header: 'Company', sortable: true },
 *   { key: 'totalComp', header: 'Total Comp', sortable: true, align: 'right',
 *     render: (v) => <MoneyDisplay amount={v as number} currency="INR" /> },
 * ];
 * <Table data={records} columns={columns} sortKey="totalComp" sortDir="desc" onSort={setSort} />
 *
 * @storybook
 * - Loading skeleton (skeletonRows prop)
 * - Custom empty state
 * - Sortable columns (ascending / descending)
 * - Row selection via checkbox column
 * - Row click handler
 */


import { ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react';
import { cn } from '@/utils/cn';

/* ── Column definition ─────────────────────────────────────────────────── */

export interface Column<T> {
  /** Data key or unique string id */
  key: keyof T | string;
  /** Column header label */
  header: React.ReactNode;
  /** Enables sort toggle on this column */
  sortable?: boolean;
  /** Cell renderer — if omitted, renders raw value as string */
  render?: (value: unknown, row: T, index: number) => React.ReactNode;
  /** Fixed column width (e.g. '120px', '10%') */
  width?: string;
  /** Cell + header text alignment */
  align?: 'left' | 'center' | 'right';
  /** Additional header cell className */
  headerClassName?: string;
  /** Additional data cell className */
  cellClassName?: string;
}

/* ── Props ─────────────────────────────────────────────────────────────── */

export interface TableProps<T extends Record<string, unknown>> {
  data: T[];
  columns: Column<T>[];
  /** Show skeleton rows instead of data */
  loading?: boolean;
  /** Number of skeleton rows to show when loading */
  skeletonRows?: number;
  /** Rendered when data is empty and not loading */
  emptyState?: React.ReactNode;
  /** Currently sorted column key */
  sortKey?: string;
  /** Current sort direction */
  sortDir?: 'asc' | 'desc';
  /** Called when a sortable header is clicked */
  onSort?: (key: string, dir: 'asc' | 'desc') => void;
  /** Row click handler */
  onRowClick?: (row: T, index: number) => void;
  /** Extra className on the wrapper div */
  className?: string;
  /** Extra className on the <table> element */
  tableClassName?: string;
  /** Unique row key extractor — defaults to index */
  rowKey?: (row: T, index: number) => string | number;
  /** Striped rows */
  striped?: boolean;
  /** Compact row height */
  compact?: boolean;
}

/* ── Skeleton cell ─────────────────────────────────────────────────────── */

function SkeletonCell({ align }: { align?: 'left' | 'center' | 'right' | undefined }) {
  return (
    <div
      className={cn(
        'h-3 rounded-[2px] bg-zinc-100 dark:bg-zinc-800 animate-pulse',
        align === 'right'  ? 'ml-auto w-16' :
        align === 'center' ? 'mx-auto w-12' : 'w-24',
      )}
      aria-hidden="true"
    />
  );
}

/* ── Sort icon ─────────────────────────────────────────────────────────── */

function SortIcon({ active, dir }: { active: boolean; dir?: 'asc' | 'desc' }) {
  if (!active) return <ArrowUpDown size={12} className="text-zinc-300 dark:text-zinc-600" aria-hidden="true" />;
  return dir === 'asc'
    ? <ArrowUp   size={12} className="text-[#00236f] dark:text-blue-400" aria-hidden="true" />
    : <ArrowDown size={12} className="text-[#00236f] dark:text-blue-400" aria-hidden="true" />;
}

/* ── Default empty state ───────────────────────────────────────────────── */

function DefaultEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <p className="text-[13px] font-medium text-zinc-500">No data available</p>
      <p className="mt-1 text-[12px] text-zinc-400">Adjust your filters or add a salary report</p>
    </div>
  );
}

/* ── Table component ───────────────────────────────────────────────────── */

function Table<T extends Record<string, unknown>>({
  data,
  columns,
  loading = false,
  skeletonRows = 8,
  emptyState,
  sortKey,
  sortDir = 'desc',
  onSort,
  onRowClick,
  className,
  tableClassName,
  rowKey,
  striped = false,
  compact = false,
}: TableProps<T>) {
  const handleSort = (key: string) => {
    if (!onSort) return;
    onSort(key, sortKey === key && sortDir === 'desc' ? 'asc' : 'desc');
  };

  const cellPy = compact ? 'py-2' : 'py-[9px]';

  return (
    <div className={cn('w-full overflow-x-auto data-scrollbar', className)}>
      <table
        className={cn('w-full border-collapse text-left', tableClassName)}
        role="grid"
        aria-busy={loading}
      >
        {/* Head */}
        <thead>
          <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60">
            {columns.map((col) => {
              const key      = String(col.key);
              const isActive = sortKey === key;
              const canSort  = col.sortable && !!onSort;

              return (
                <th
                  key={key}
                  style={col.width ? { width: col.width } : undefined}
                  aria-sort={isActive ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined}
                  className={cn(
                    'px-3 py-2.5',
                    'text-[10px] font-semibold text-zinc-500 dark:text-zinc-400',
                    'tracking-[0.06em] uppercase select-none',
                    col.align === 'right'  ? 'text-right' :
                    col.align === 'center' ? 'text-center' : 'text-left',
                    canSort && 'cursor-pointer hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors',
                    col.headerClassName,
                  )}
                  onClick={canSort ? () => handleSort(key) : undefined}
                >
                  <span className={cn('inline-flex items-center gap-1', col.align === 'right' && 'flex-row-reverse')}>
                    {col.header}
                    {canSort && <SortIcon active={isActive} dir={sortDir} />}
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>

        {/* Body */}
        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {loading
            ? Array.from({ length: skeletonRows }).map((_, ri) => (
                <tr key={ri} className="animate-pulse">
                  {columns.map((col) => (
                    <td key={String(col.key)} className={cn('px-3', cellPy)}>
                      <SkeletonCell align={col.align} />
                    </td>
                  ))}
                </tr>
              ))
            : data.length === 0
            ? (
                <tr>
                  <td colSpan={columns.length}>
                    {emptyState ?? <DefaultEmptyState />}
                  </td>
                </tr>
              )
            : data.map((row, ri) => (
                <tr
                  key={rowKey ? rowKey(row, ri) : ri}
                  onClick={onRowClick ? () => onRowClick(row, ri) : undefined}
                  className={cn(
                    'transition-colors duration-[100ms]',
                    onRowClick && 'cursor-pointer',
                    striped && ri % 2 === 1 && 'bg-zinc-50/50 dark:bg-zinc-900/30',
                    'hover:bg-zinc-50 dark:hover:bg-zinc-800/50',
                  )}
                >
                  {columns.map((col) => {
                    const key   = String(col.key);
                    const value = row[col.key as keyof T];
                    return (
                      <td
                        key={key}
                        className={cn(
                          'px-3',
                          cellPy,
                          'text-[13px] text-zinc-700 dark:text-zinc-300',
                          col.align === 'right'  ? 'text-right' :
                          col.align === 'center' ? 'text-center' : 'text-left',
                          col.cellClassName,
                        )}
                      >
                        {col.render ? col.render(value, row, ri) : String(value ?? '')}
                      </td>
                    );
                  })}
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}

Table.displayName = 'Table';

export { Table };
