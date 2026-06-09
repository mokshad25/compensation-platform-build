'use client';

import { useMemo, useState, useEffect, Fragment, useRef, useCallback, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type VisibilityState,
  type PaginationState,
  type Row,
  type HeaderGroup,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  ChevronUp, ChevronDown, ChevronsUpDown,
  PlusCircle, CheckCircle2,
  ChevronFirst, ChevronLast, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { Badge } from '@/design-system/primitives/Badge';
import type { FlatSalaryRecord } from '@/lib/data/transforms';
import type { SortBy, SortOrder } from '@/lib/filterState';
import { useStore, COMPARISON_MAX } from '@/lib/store';
import {
  getCountryFlag,
  formatRelativeTime,
  formatBonusPercent,
  formatComp,
  getLogoInitials,
  getLogoColorClass,
} from '../utils/formatSalaryRow';
import { NoFilterResults } from '@/shared/components/feedback/EmptyStates';
import { Toolbar } from './Toolbar';

/* ── Types ──────────────────────────────────────────────────────────── */

type BadgeVariant = 'brand' | 'primary' | 'success' | 'warning' | 'neutral';

interface ColMeta {
  align?:        'left' | 'right';
  mobileHidden?: boolean;  // hides th/td below md breakpoint
  mobileOnly?:   boolean;  // shows th/td only below md breakpoint
}

/* ── Tier badge config ──────────────────────────────────────────────── */

const TIER_BADGE: Record<string, { variant: BadgeVariant; label: string }> = {
  faang:         { variant: 'brand',   label: 'FAANG'   },
  tier2:         { variant: 'primary', label: 'Tier 2'  },
  india_unicorn: { variant: 'success', label: 'Unicorn' },
  startup:       { variant: 'warning', label: 'Startup' },
};

/* ── Text highlight ─────────────────────────────────────────────────── */

function Highlight({ text, search }: { text: string; search: string }) {
  const q = search.trim().toLowerCase();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q);
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-300 rounded-[2px]">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

/* ── Add-to-compare cell button ─────────────────────────────────────── */

function CompareBtn({ compId }: { compId: string }) {
  const ids    = useStore((s) => s.comparisonIds);
  const toggle = useStore((s) => s.toggleComparison);
  const inCompare = ids.includes(compId);
  const disabled  = !inCompare && ids.length >= COMPARISON_MAX;

  return (
    <button
      type="button"
      onClick={() => toggle(compId)}
      disabled={disabled}
      title={
        inCompare   ? 'Remove from compare'
        : disabled  ? 'Compare limit reached (max 4)'
        : 'Add to compare'
      }
      className={cn(
        'opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity',
        'flex items-center justify-center w-7 h-7 rounded-md',
        inCompare
          ? 'text-[#00236f] dark:text-[#86a0ff]'
          : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200',
        disabled && 'cursor-not-allowed opacity-30 group-hover:opacity-30',
      )}
      aria-label={inCompare ? 'Remove from compare' : 'Add to compare'}
    >
      {inCompare ? <CheckCircle2 size={16} /> : <PlusCircle size={16} />}
    </button>
  );
}

/* ── Sort icon ──────────────────────────────────────────────────────── */

const SortIcon = memo(function SortIcon({ sorted }: { sorted: false | 'asc' | 'desc' }) {
  if (sorted === 'asc')  return <ChevronUp   size={12} className="shrink-0" aria-hidden="true" />;
  if (sorted === 'desc') return <ChevronDown size={12} className="shrink-0" aria-hidden="true" />;
  return <ChevronsUpDown size={12} className="shrink-0 opacity-30" aria-hidden="true" />;
});

/* ── Table header cell (sortable / non-sortable) ────────────────────── */

function ariaSortAttr(sorted: false | 'asc' | 'desc'): React.AriaAttributes['aria-sort'] {
  if (sorted === 'asc')  return 'ascending';
  if (sorted === 'desc') return 'descending';
  return 'none';
}

function handleSortKeyDown(
  e: React.KeyboardEvent,
  handler: ((e: unknown) => void) | undefined,
) {
  if ((e.key === 'Enter' || e.key === ' ') && handler) {
    e.preventDefault();
    handler(e);
  }
}

/* ── Column definitions ─────────────────────────────────────────────── */

function buildColumns(
  search: string,
  expandedRows: Set<string>,
  toggleRow: (id: string) => void,
): ColumnDef<FlatSalaryRecord>[] {
  return [
    {
      id: 'company',
      accessorFn: (r) => r.company_name,
      header: 'Company',
      enableSorting: true,
      meta: { align: 'left' } satisfies ColMeta,
      cell: ({ row }) => {
        const r = row.original;
        const tier = TIER_BADGE[r.company_tier];
        const expanded = expandedRows.has(row.id);
        return (
          <div className="flex items-center gap-2 min-w-0">
            {/* Mobile-only expand toggle embedded in company cell */}
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); toggleRow(row.id); }}
              className="md:hidden flex items-center justify-center w-8 h-8 shrink-0 text-zinc-400 dark:text-zinc-500 -ml-1"
              aria-label={expanded ? 'Collapse row' : 'Expand row'}
              aria-expanded={expanded}
            >
              <ChevronDown size={13} className={cn('transition-transform duration-150', expanded && 'rotate-180')} />
            </button>
            <span
              className={cn(
                'flex items-center justify-center w-7 h-7 rounded-md text-[10px] font-bold shrink-0 select-none',
                getLogoColorClass(r.company_id),
              )}
              aria-hidden="true"
            >
              {getLogoInitials(r.company_name, r.company_id)}
            </span>
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-[13px] font-medium text-zinc-900 dark:text-zinc-100 truncate leading-tight">
                <Highlight text={r.company_name} search={search} />
              </span>
              {tier && (
                <span className="hidden md:block"><Badge variant={tier.variant} size="sm">{tier.label}</Badge></span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      id: 'role',
      accessorFn: (r) => r.level_short_title,
      header: 'Role / Level',
      enableSorting: true,
      meta: { align: 'left' } satisfies ColMeta,   // visible on all viewports
      cell: ({ row }) => {
        const r = row.original;
        return (
          <div className="flex flex-col gap-1">
            <span
              title={r.level_title}
              className="inline-flex items-center px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 w-fit"
            >
              <Highlight text={r.level_short_title} search={search} />
            </span>
            <span className="text-[11px] text-zinc-400 dark:text-zinc-500 truncate max-w-[80px] md:max-w-[160px]">
              <Highlight text={r.level_title} search={search} />
            </span>
          </div>
        );
      },
    },
    {
      id: 'location',
      accessorFn: (r) => r.city,
      header: 'Location',
      enableSorting: true,
      meta: { align: 'left', mobileHidden: true } satisfies ColMeta,
      cell: ({ row }) => {
        const r = row.original;
        return (
          <span className="text-[13px] text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
            <span className="mr-1.5" aria-hidden="true">{getCountryFlag(r.country)}</span>
            <Highlight text={r.city} search={search} />
          </span>
        );
      },
    },
    {
      id: 'base_salary',
      accessorKey: 'base_salary',
      header: 'Base Salary',
      enableSorting: true,
      meta: { align: 'right', mobileHidden: true } satisfies ColMeta,
      cell: ({ row }) => (
        <span className="text-[13px] text-zinc-800 dark:text-zinc-200 font-mono tabular-nums">
          {formatComp(row.original.base_salary, row.original.currency)}
        </span>
      ),
    },
    {
      id: 'bonus',
      accessorKey: 'annual_bonus',
      header: 'Bonus',
      enableSorting: true,
      meta: { align: 'right', mobileHidden: true } satisfies ColMeta,
      cell: ({ row }) => {
        const r = row.original;
        return (
          <div className="flex flex-col items-end gap-0.5">
            <span className="text-[13px] text-zinc-800 dark:text-zinc-200 font-mono tabular-nums">
              {formatComp(r.annual_bonus, r.currency)}
            </span>
            <span className="text-[11px] text-zinc-400 tabular-nums">
              {formatBonusPercent(r.annual_bonus, r.base_salary)}
            </span>
          </div>
        );
      },
    },
    {
      id: 'stock_value_annual',
      accessorKey: 'stock_value_annual',
      header: 'Equity / Stock',
      enableSorting: true,
      meta: { align: 'right', mobileHidden: true } satisfies ColMeta,
      cell: ({ row }) => {
        const r = row.original;
        return (
          <span className="text-[13px] text-zinc-800 dark:text-zinc-200 font-mono tabular-nums">
            {r.stock_value_annual > 0 ? formatComp(r.stock_value_annual, r.currency) : '—'}
          </span>
        );
      },
    },
    {
      id: 'total_compensation',
      accessorKey: 'total_compensation',
      header: 'Total Comp',
      enableSorting: true,
      meta: { align: 'right' } satisfies ColMeta,
      cell: ({ row }) => (
        <span className="text-[13px] font-bold text-zinc-900 dark:text-zinc-50 font-mono tabular-nums">
          {formatComp(row.original.total_compensation, row.original.currency)}
        </span>
      ),
    },
    {
      id: 'yoe',
      accessorKey: 'yoe',
      header: 'YOE',
      enableSorting: true,
      meta: { align: 'right', mobileHidden: true } satisfies ColMeta,
      cell: ({ row }) => (
        <span className="text-[13px] text-zinc-700 dark:text-zinc-300 tabular-nums">
          {row.original.yoe}y
        </span>
      ),
    },
    {
      id: 'reported_at',
      accessorKey: 'reported_at',
      header: 'Reported',
      enableSorting: true,
      meta: { align: 'right', mobileHidden: true } satisfies ColMeta,
      cell: ({ row }) => (
        <span
          title={row.original.reported_at}
          className="text-[12px] text-zinc-400 dark:text-zinc-500 tabular-nums"
        >
          {formatRelativeTime(row.original.reported_at)}
        </span>
      ),
    },
    {
      id: 'actions',
      header: '',
      enableSorting: false,
      enableHiding: false,
      size: 44,
      meta: { align: 'left', mobileHidden: true } satisfies ColMeta,
      cell: ({ row }) => (
        <CompareBtn compId={`${row.original.company_slug}:${row.original.normalised_level}`} />
      ),
    },
  ];
}

/* ── Pagination bar ─────────────────────────────────────────────────── */

const PaginationBar = memo(function PaginationBar({
  pageIndex,
  totalPages,
  totalRows,
  pageSize,
  onFirst,
  onPrev,
  onNext,
  onLast,
}: {
  pageIndex: number;
  totalPages: number;
  totalRows: number;
  pageSize: number;
  onFirst: () => void;
  onPrev:  () => void;
  onNext:  () => void;
  onLast:  () => void;
}) {
  const start = pageIndex * pageSize + 1;
  const end   = Math.min((pageIndex + 1) * pageSize, totalRows);
  const isFirst = pageIndex === 0;
  const isLast  = pageIndex >= totalPages - 1;

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
      <span className="text-[12px] text-zinc-400 tabular-nums">
        {start}–{end} of {totalRows.toLocaleString()} results
      </span>
      <div className="flex items-center gap-1">
        {(
          [
            { fn: onFirst, disabled: isFirst,  label: 'First page',    Icon: ChevronFirst },
            { fn: onPrev,  disabled: isFirst,  label: 'Previous page', Icon: ChevronLeft  },
          ] as const
        ).map(({ fn, disabled, label, Icon }) => (
          <button key={label} type="button" onClick={fn} disabled={disabled} aria-label={label}
            className={cn('flex items-center justify-center w-9 h-9 rounded-[4px] text-zinc-600 dark:text-zinc-400',
              'hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors',
              'disabled:opacity-30 disabled:cursor-not-allowed')}
          >
            <Icon size={13} />
          </button>
        ))}
        <span className="px-3 text-[12px] font-medium text-zinc-700 dark:text-zinc-300 tabular-nums">
          {pageIndex + 1} / {totalPages}
        </span>
        {(
          [
            { fn: onNext, disabled: isLast, label: 'Next page',  Icon: ChevronRight },
            { fn: onLast, disabled: isLast, label: 'Last page',  Icon: ChevronLast  },
          ] as const
        ).map(({ fn, disabled, label, Icon }) => (
          <button key={label} type="button" onClick={fn} disabled={disabled} aria-label={label}
            className={cn('flex items-center justify-center w-9 h-9 rounded-[4px] text-zinc-600 dark:text-zinc-400',
              'hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors',
              'disabled:opacity-30 disabled:cursor-not-allowed')}
          >
            <Icon size={13} />
          </button>
        ))}
      </div>
    </div>
  );
});

// ── Threshold above which tbody is virtualised ────────────────────────────────
const VIRTUALISE_THRESHOLD = 50;

/* ── Horizontal scroll shadow wrapper ───────────────────────────────── */

function ScrollShadowX({ children }: { children: React.ReactNode }) {
  const ref   = useRef<HTMLDivElement>(null);
  const [atEnd, setAtEnd] = useState(true);

  const check = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    check();
    el.addEventListener('scroll', check, { passive: true });
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => { el.removeEventListener('scroll', check); ro.disconnect(); };
  }, [check]);

  return (
    <div className="relative">
      <div ref={ref} className="overflow-x-auto">
        {children}
      </div>
      {!atEnd && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white dark:from-zinc-950 to-transparent"
        />
      )}
    </div>
  );
}

/* ── Virtual tbody ──────────────────────────────────────────────────── */

interface VirtualTableBodyProps {
  rows:         Row<FlatSalaryRecord>[];
  headerGroups: HeaderGroup<FlatSalaryRecord>[];
}

function VirtualTableBody({ rows, headerGroups }: VirtualTableBodyProps) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count:            rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize:     useCallback(() => 53, []),
    overscan:         8,
  });

  const virtualItems = virtualizer.getVirtualItems();
  const totalHeight  = virtualizer.getTotalSize();

  return (
    <div ref={parentRef} className="overflow-x-auto overflow-y-auto" style={{ maxHeight: '60vh' }}>
      <table className="w-full min-w-[920px] text-sm border-collapse" aria-label="Salary data">
        <thead className="sticky top-0 z-10 bg-zinc-50 dark:bg-zinc-900 border-b-2 border-zinc-200 dark:border-zinc-700">
          {headerGroups.map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((header) => {
                const meta    = header.column.columnDef.meta as ColMeta | undefined;
                const align   = meta?.align ?? 'left';
                const canSort = header.column.getCanSort();
                const sorted  = header.column.getIsSorted();
                const sortHandler = canSort ? header.column.getToggleSortingHandler() : undefined;
                return (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    scope="col"
                    onClick={sortHandler}
                    onKeyDown={canSort ? (e) => handleSortKeyDown(e, sortHandler) : undefined}
                    tabIndex={canSort ? 0 : undefined}
                    aria-sort={canSort ? ariaSortAttr(sorted) : undefined}
                    className={cn(
                      'py-2.5 px-2 md:px-4 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide select-none whitespace-nowrap',
                      align === 'right' ? 'text-right' : 'text-left',
                      canSort && 'cursor-pointer hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500',
                      meta?.mobileHidden && 'hidden md:table-cell',
                      meta?.mobileOnly   && 'md:hidden',
                    )}
                    title={canSort ? 'Click to sort · Shift+click to add secondary sort' : undefined}
                  >
                    <span className={cn('inline-flex items-center gap-1', align === 'right' && 'flex-row-reverse')}>
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {canSort && <SortIcon sorted={sorted} />}
                    </span>
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody style={{ display: 'block', height: totalHeight, position: 'relative' }}>
          {virtualItems.map((vItem) => {
            const row = rows[vItem.index];
            if (!row) return null;
            return (
              <tr
                key={row.id}
                data-index={vItem.index}
                ref={virtualizer.measureElement}
                className={cn(
                  'absolute w-full group border-b border-zinc-100 dark:border-zinc-800/80',
                  'hover:bg-blue-50/30 dark:hover:bg-zinc-800/50 transition-colors duration-75',
                )}
                style={{ transform: `translateY(${vItem.start}px)` }}
              >
                {row.getVisibleCells().map((cell) => {
                  const meta  = cell.column.columnDef.meta as ColMeta | undefined;
                  const align = meta?.align ?? 'left';
                  return (
                    <td
                      key={cell.id}
                      className={cn(
                        'py-3',
                        'px-2 md:px-4',
                        align === 'right' ? 'text-right' : 'text-left',
                        meta?.mobileHidden && 'hidden md:table-cell',
                        meta?.mobileOnly   && 'md:hidden',
                      )}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ── SalaryTable ────────────────────────────────────────────────────── */

interface SalaryTableProps {
  data: FlatSalaryRecord[];
  totalCount: number;
  searchInput: string;
  onSearchChange: (value: string) => void;
  pageParam: number;
  pageSizeParam: number;
  sortByParam: SortBy;
  sortOrderParam: SortOrder;
  onPageChange: (page: number) => void;
  onPageSizeChange: (ps: number) => void;
  onSortChange: (sortBy: SortBy, sortOrder: SortOrder) => void;
  onClearFilters: () => void;
}

export function SalaryTable({
  data,
  totalCount,
  searchInput,
  onSearchChange,
  pageParam,
  pageSizeParam,
  sortByParam,
  sortOrderParam,
  onPageChange,
  onPageSizeChange,
  onSortChange,
  onClearFilters,
}: SalaryTableProps) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const toggleRow = useCallback((id: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const columns = useMemo(
    () => buildColumns(searchInput, expandedRows, toggleRow),
    [searchInput, expandedRows, toggleRow],
  );

  const [sorting, setSorting] = useState<SortingState>([
    { id: sortByParam, desc: sortOrderParam === 'desc' },
  ]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: pageParam - 1,
    pageSize:  pageSizeParam,
  });

  const table = useReactTable({
    data,
    columns,
    state:         { sorting, columnVisibility, pagination },
    getCoreRowModel:       getCoreRowModel(),
    getSortedRowModel:     getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    enableMultiSort:       true,
    isMultiSortEvent:      (e) => (e as MouseEvent).shiftKey,
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater;
      setSorting(next);
      const primary = next[0];
      if (primary) {
        onSortChange(primary.id as SortBy, primary.desc ? 'desc' : 'asc');
      }
    },
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: (updater) => {
      const next = typeof updater === 'function' ? updater(pagination) : updater;
      setPagination(next);
      if (next.pageSize !== pagination.pageSize) {
        onPageSizeChange(next.pageSize);
      } else if (next.pageIndex !== pagination.pageIndex) {
        onPageChange(next.pageIndex + 1);
      }
    },
  });

  const allLeafCols = table.getAllLeafColumns();
  const rows        = table.getRowModel().rows;
  const { pageIndex, pageSize } = table.getState().pagination;
  const totalPages  = table.getPageCount();

  return (
    <div className="flex flex-col rounded-[8px] border border-zinc-200 dark:border-zinc-800">
      <Toolbar
        searchInput={searchInput}
        onSearchChange={onSearchChange}
        totalCount={totalCount}
        filteredCount={data.length}
        pageSize={pageSizeParam}
        onPageSizeChange={(ps) => table.setPageSize(ps)}
        columns={allLeafCols}
      />

      {data.length === 0 ? (
        <NoFilterResults onClearFilters={onClearFilters} />
      ) : (
        <>
          {rows.length > VIRTUALISE_THRESHOLD ? (
            <VirtualTableBody rows={rows} headerGroups={table.getHeaderGroups()} />
          ) : (
          <ScrollShadowX>
            <table className="w-full min-w-[320px] md:min-w-[920px] text-sm border-collapse" aria-label="Salary data">
              <thead className="sticky top-0 z-10 bg-zinc-50 dark:bg-zinc-900 border-b-2 border-zinc-200 dark:border-zinc-700">
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id}>
                    {hg.headers.map((header) => {
                      const meta    = header.column.columnDef.meta as ColMeta | undefined;
                      const align   = meta?.align ?? 'left';
                      const canSort = header.column.getCanSort();
                      const sorted  = header.column.getIsSorted();
                      const sortHandler = canSort ? header.column.getToggleSortingHandler() : undefined;
                      return (
                        <th
                          key={header.id}
                          colSpan={header.colSpan}
                          scope="col"
                          onClick={sortHandler}
                          onKeyDown={canSort ? (e) => handleSortKeyDown(e, sortHandler) : undefined}
                          tabIndex={canSort ? 0 : undefined}
                          aria-sort={canSort ? ariaSortAttr(sorted) : undefined}
                          className={cn(
                            'py-2.5 px-2 md:px-4 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide select-none whitespace-nowrap',
                            align === 'right' ? 'text-right' : 'text-left',
                            canSort && 'cursor-pointer hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500',
                            meta?.mobileHidden && 'hidden md:table-cell',
                            meta?.mobileOnly   && 'md:hidden',
                          )}
                          title={canSort ? 'Click to sort · Shift+click to add secondary sort' : undefined}
                        >
                          <span className={cn('inline-flex items-center gap-1', align === 'right' && 'flex-row-reverse')}>
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {canSort && <SortIcon sorted={sorted} />}
                          </span>
                        </th>
                      );
                    })}
                  </tr>
                ))}
              </thead>
              <tbody>
                {rows.map((row, rowIndex) => {
                  const expanded = expandedRows.has(row.id);
                  const r = row.original;
                  return (
                    <Fragment key={row.id}>
                      <tr
                        className={cn(
                          'row-fade-in group border-b border-zinc-100 dark:border-zinc-800/80',
                          'hover:bg-blue-50/30 dark:hover:bg-zinc-800/50',
                          'transition-colors duration-75',
                          expanded && 'border-b-0',
                        )}
                        style={{ animationDelay: `${Math.min(rowIndex * 0.03, 0.45)}s` }}
                      >
                        {row.getVisibleCells().map((cell) => {
                          const meta  = cell.column.columnDef.meta as ColMeta | undefined;
                          const align = meta?.align ?? 'left';
                          return (
                            <td
                              key={cell.id}
                              className={cn(
                                'py-3',
                                'px-2 md:px-4',
                                align === 'right' ? 'text-right' : 'text-left',
                                meta?.mobileHidden && 'hidden md:table-cell',
                                meta?.mobileOnly   && 'md:hidden',
                              )}
                            >
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </td>
                          );
                        })}
                      </tr>
                      {/* Mobile expand panel */}
                      <AnimatePresence>
                      {expanded && (
                        <motion.tr
                          key={`expand-${row.id}`}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1, transition: { duration: 0.15 } }}
                          exit={{ opacity: 0, transition: { duration: 0.1 } }}
                          className="md:hidden border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/60 dark:bg-zinc-900/40"
                        >
                          <td colSpan={allLeafCols.length} className="px-4 py-3">
                            <dl className="grid grid-cols-2 gap-x-6 gap-y-2">
                              <div>
                                <dt className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">Location</dt>
                                <dd className="text-[12px] text-zinc-700 dark:text-zinc-300 mt-0.5">{r.city}</dd>
                              </div>
                              <div>
                                <dt className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">Base</dt>
                                <dd className="text-[12px] font-mono tabular-nums text-zinc-700 dark:text-zinc-300 mt-0.5">{formatComp(r.base_salary, r.currency)}</dd>
                              </div>
                              <div>
                                <dt className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">Bonus</dt>
                                <dd className="text-[12px] font-mono tabular-nums text-zinc-700 dark:text-zinc-300 mt-0.5">{formatComp(r.annual_bonus, r.currency)}</dd>
                              </div>
                              <div>
                                <dt className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">Equity</dt>
                                <dd className="text-[12px] font-mono tabular-nums text-zinc-700 dark:text-zinc-300 mt-0.5">
                                  {r.stock_value_annual > 0 ? formatComp(r.stock_value_annual, r.currency) : '—'}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">YOE</dt>
                                <dd className="text-[12px] text-zinc-700 dark:text-zinc-300 mt-0.5">{r.yoe}y</dd>
                              </div>
                              <div>
                                <dt className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">Reported</dt>
                                <dd className="text-[12px] text-zinc-500 dark:text-zinc-400 mt-0.5">{formatRelativeTime(r.reported_at)}</dd>
                              </div>
                            </dl>
                          </td>
                        </motion.tr>
                      )}
                      </AnimatePresence>
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </ScrollShadowX>
          )}

          <PaginationBar
            pageIndex={pageIndex}
            totalPages={totalPages}
            totalRows={data.length}
            pageSize={pageSize}
            onFirst={() => table.setPageIndex(0)}
            onPrev={() => table.previousPage()}
            onNext={() => table.nextPage()}
            onLast={() => table.setPageIndex(totalPages - 1)}
          />
        </>
      )}
    </div>
  );
}
