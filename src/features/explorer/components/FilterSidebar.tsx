'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { ChevronDown, X, Search } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { FlatSalaryRecord } from '@/lib/data/transforms';
import type { FilterParams } from '@/lib/filterState';
import { formatCurrency } from '@/lib/data/dataUtils';
import {
  useFilterOptions,
  geoLabel,
  GEO_ORDER,
  type CompanyOption,
  type NormLevelOption,
  type LocationOption,
} from '../hooks/useFilterOptions';

/* ── Salary slider constants (INR-biased, covers all data) ─── */
const SAL_MIN  = 0;
const SAL_MAX  = 50_000_000; // 5 Cr
const SAL_STEP = 50_000;     // 50k

const YOE_MIN  = 0;
const YOE_MAX  = 20;
const YOE_STEP = 1;

/* ── Collapsible section ──────────────────────────────────── */

interface CollapsibleProps {
  title: string;
  badge?: number;
  onClear?: () => void;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function Collapsible({ title, badge, onClear, defaultOpen = true, children }: CollapsibleProps) {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = `filter-section-${title.toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <div className="border-b border-zinc-100 dark:border-zinc-800 last:border-0">
      <div className="flex items-center justify-between py-3 px-4">
        <button
          className="flex items-center gap-2 text-[13px] font-semibold text-zinc-800 dark:text-zinc-200 flex-1 text-left"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={contentId}
        >
          <span>{title}</span>
          {!open && badge != null && badge > 0 && (
            <span className="inline-flex items-center justify-center h-4 min-w-4 px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold leading-none" aria-label={`${badge} selected`}>
              {badge}
            </span>
          )}
          <ChevronDown
            size={14}
            className={cn(
              'ml-auto text-zinc-500 transition-transform duration-200',
              open && 'rotate-180',
            )}
            aria-hidden="true"
          />
        </button>
        {open && onClear && badge != null && badge > 0 && (
          <button
            onClick={onClear}
            className="ml-2 text-[11px] text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors whitespace-nowrap"
            aria-label={`Clear ${title} filter`}
          >
            Clear
          </button>
        )}
      </div>
      <div
        id={contentId}
        className={cn('grid transition-all duration-200', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}
      >
        <div className="overflow-hidden">
          <div className="pb-3">{children}</div>
        </div>
      </div>
    </div>
  );
}

/* ── Checkbox row ────────────────────────────────────────── */

function CheckRow({
  label,
  count,
  checked,
  onChange,
}: {
  label: React.ReactNode;
  count?: number;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2.5 px-4 py-1.5 cursor-pointer group hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
      {/* Real checkbox for screen readers — visually replaced by the span below */}
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only"
      />
      {/* Visual custom checkbox (aria-hidden — the real input above handles a11y) */}
      <span
        aria-hidden="true"
        className={cn(
          'flex-shrink-0 w-4 h-4 rounded border transition-all duration-100',
          checked
            ? 'bg-blue-600 border-blue-600'
            : 'border-zinc-300 dark:border-zinc-600 group-hover:border-zinc-400',
        )}
      >
        {checked && (
          <svg viewBox="0 0 10 8" fill="none" className="w-full h-full p-[2px]">
            <path d="M1 4l2.5 2.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className="flex-1 text-[13px] text-zinc-700 dark:text-zinc-300 leading-none">{label}</span>
      {count != null && (
        <span className="text-[11px] text-zinc-500 dark:text-zinc-400" aria-label={`${count} results`}>{count}</span>
      )}
    </label>
  );
}

/* ── Dual-thumb range slider ─────────────────────────────── */

interface DualSliderProps {
  min: number;
  max: number;
  step: number;
  low: number;
  high: number;
  onLowChange: (v: number) => void;
  onHighChange: (v: number) => void;
  formatLabel: (v: number) => string;
  labelPrefix?: string;
}

function DualSlider({ min, max, step, low, high, onLowChange, onHighChange, formatLabel, labelPrefix = 'Value' }: DualSliderProps) {
  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  const lowPct  = pct(low);
  const highPct = pct(high);

  const thumbCls = cn(
    'absolute w-full appearance-none bg-transparent pointer-events-none',
    '[&::-webkit-slider-thumb]:appearance-none',
    '[&::-webkit-slider-thumb]:pointer-events-auto',
    '[&::-webkit-slider-thumb]:w-4',
    '[&::-webkit-slider-thumb]:h-4',
    '[&::-webkit-slider-thumb]:rounded-full',
    '[&::-webkit-slider-thumb]:bg-white',
    '[&::-webkit-slider-thumb]:border-2',
    '[&::-webkit-slider-thumb]:border-blue-600',
    '[&::-webkit-slider-thumb]:cursor-pointer',
    '[&::-webkit-slider-thumb]:shadow-sm',
    '[&::-webkit-slider-runnable-track]:bg-transparent',
  );

  return (
    <div className="px-4">
      <div className="relative flex items-center h-5">
        {/* Track BG */}
        <div className="absolute w-full h-1 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        {/* Track fill */}
        <div
          className="absolute h-1 rounded-full bg-blue-500"
          style={{ left: `${lowPct}%`, right: `${100 - highPct}%` }}
        />
        {/* Low thumb */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={low}
          onChange={(e) => {
            const v = Number(e.target.value);
            onLowChange(Math.min(v, high - step));
          }}
          className={thumbCls}
          style={{ zIndex: low > max - step ? 5 : 3 }}
          aria-label={`${labelPrefix} minimum`}
          aria-valuetext={formatLabel(low)}
        />
        {/* High thumb */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={high}
          onChange={(e) => {
            const v = Number(e.target.value);
            onHighChange(Math.max(v, low + step));
          }}
          className={thumbCls}
          style={{ zIndex: 4 }}
          aria-label={`${labelPrefix} maximum`}
          aria-valuetext={high >= max ? `${formatLabel(max)} or more` : formatLabel(high)}
        />
      </div>
      <div className="flex justify-between mt-2 text-[11px] text-zinc-500 dark:text-zinc-400">
        <span>{formatLabel(low)}</span>
        <span>{high >= max ? `${formatLabel(max)}+` : formatLabel(high)}</span>
      </div>
    </div>
  );
}

/* ── Company filter section ──────────────────────────────── */

function CompanyFilter({
  companies,
  selected,
  onChange,
}: {
  companies: CompanyOption[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const [search, setSearch] = useState('');
  const filtered = search.trim()
    ? companies.filter((c) => c.name.toLowerCase().includes(search.trim().toLowerCase()))
    : companies;

  const toggle = (id: string) => {
    onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  };

  return (
    <Collapsible
      title="Company"
      badge={selected.length}
      onClear={() => onChange([])}
    >
      {/* Search within companies */}
      <div className="px-4 pb-2">
        <div className="relative">
          <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search companies…"
            className="w-full pl-7 pr-2 py-1.5 text-[12px] rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-600" aria-label="Clear company search">
              <X size={11} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      <div className="max-h-44 overflow-y-auto">
        {filtered.map((c) => (
          <CheckRow
            key={c.id}
            label={c.name}
            count={c.count}
            checked={selected.includes(c.id)}
            onChange={() => toggle(c.id)}
          />
        ))}
        {filtered.length === 0 && (
          <p className="px-4 py-2 text-[12px] text-zinc-400">No companies match.</p>
        )}
      </div>
    </Collapsible>
  );
}

/* ── Level filter section ────────────────────────────────── */

const LEVEL_LABEL: Record<string, string> = {
  L3: 'Junior / Entry',
  L4: 'Mid-level',
  L5: 'Senior',
  L6: 'Staff / Lead',
  L7: 'Principal / Director',
};

function LevelFilter({
  levels,
  selected,
  onChange,
}: {
  levels: NormLevelOption[];
  selected: string[];
  onChange: (lvls: string[]) => void;
}) {
  const toggle = (lvl: string) => {
    onChange(selected.includes(lvl) ? selected.filter((x) => x !== lvl) : [...selected, lvl]);
  };

  return (
    <Collapsible title="Level" badge={selected.length} onClear={() => onChange([])}>
      {levels.map((l) => (
        <CheckRow
          key={l.normalised_level}
          label={
            <span className="flex items-center gap-1.5">
              <span className="font-medium">{l.normalised_level}</span>
              {LEVEL_LABEL[l.normalised_level] && (
                <span className="text-zinc-400 dark:text-zinc-500">· {LEVEL_LABEL[l.normalised_level]}</span>
              )}
            </span>
          }
          count={l.count}
          checked={selected.includes(l.normalised_level)}
          onChange={() => toggle(l.normalised_level)}
        />
      ))}
    </Collapsible>
  );
}

/* ── Location filter section ─────────────────────────────── */

function LocationFilter({
  locations,
  selected,
  onChange,
}: {
  locations: LocationOption[];
  selected: string[];
  onChange: (locs: string[]) => void;
}) {
  const toggle = (id: string) => {
    onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  };

  const grouped = GEO_ORDER.map((geo) => ({
    geo,
    label: geoLabel(geo),
    items: locations.filter((l) => l.geo === geo),
  })).filter((g) => g.items.length > 0);

  return (
    <Collapsible title="Location" badge={selected.length} onClear={() => onChange([])}>
      {grouped.map((group) => (
        <div key={group.geo}>
          <p className="px-4 pt-1.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            {group.label}
          </p>
          {group.items.map((loc) => (
            <CheckRow
              key={loc.id}
              label={loc.city}
              count={loc.count}
              checked={selected.includes(loc.id)}
              onChange={() => toggle(loc.id)}
            />
          ))}
        </div>
      ))}
    </Collapsible>
  );
}

/* ── Salary range ────────────────────────────────────────── */

function SalaryFilter({
  salaryMin,
  salaryMax,
  onChange,
}: {
  salaryMin: number;
  salaryMax: number;
  onChange: (min: number, max: number) => void;
}) {
  const initLow  = salaryMin > 0 ? salaryMin : SAL_MIN;
  const initHigh = salaryMax > 0 ? salaryMax : SAL_MAX;

  const [low, setLow]   = useState(initLow);
  const [high, setHigh] = useState(initHigh);
  const commitRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync from URL when navigating back/forward
  useEffect(() => {
    setLow(salaryMin > 0 ? salaryMin : SAL_MIN);
    setHigh(salaryMax > 0 ? salaryMax : SAL_MAX);
  }, [salaryMin, salaryMax]);

  const commit = useCallback(
    (lo: number, hi: number) => {
      if (commitRef.current) clearTimeout(commitRef.current);
      commitRef.current = setTimeout(() => {
        // 0 means "no bound" in the URL convention
        onChange(lo === SAL_MIN ? 0 : lo, hi === SAL_MAX ? 0 : hi);
      }, 400);
    },
    [onChange],
  );

  const isActive = salaryMin > 0 || salaryMax > 0;

  return (
    <Collapsible
      title="Total Compensation"
      badge={isActive ? 1 : 0}
      onClear={() => {
        setLow(SAL_MIN);
        setHigh(SAL_MAX);
        onChange(0, 0);
      }}
    >
      <DualSlider
        min={SAL_MIN}
        max={SAL_MAX}
        step={SAL_STEP}
        low={low}
        high={high}
        onLowChange={(v) => { setLow(v); commit(v, high); }}
        onHighChange={(v) => { setHigh(v); commit(low, v); }}
        formatLabel={(v) => formatCurrency(v, 'INR', true)}
        labelPrefix="Total compensation"
      />
    </Collapsible>
  );
}

/* ── YOE range ───────────────────────────────────────────── */

function YoeFilter({
  yoeMin,
  yoeMax,
  onChange,
}: {
  yoeMin: number;
  yoeMax: number;
  onChange: (min: number, max: number) => void;
}) {
  const initLow  = yoeMin > 0 ? yoeMin : YOE_MIN;
  const initHigh = yoeMax > 0 ? yoeMax : YOE_MAX;

  const [low, setLow]   = useState(initLow);
  const [high, setHigh] = useState(initHigh);
  const commitRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setLow(yoeMin > 0 ? yoeMin : YOE_MIN);
    setHigh(yoeMax > 0 ? yoeMax : YOE_MAX);
  }, [yoeMin, yoeMax]);

  const commit = useCallback(
    (lo: number, hi: number) => {
      if (commitRef.current) clearTimeout(commitRef.current);
      commitRef.current = setTimeout(() => {
        onChange(lo === YOE_MIN ? 0 : lo, hi === YOE_MAX ? 0 : hi);
      }, 400);
    },
    [onChange],
  );

  const isActive = yoeMin > 0 || yoeMax > 0;

  return (
    <Collapsible
      title="Years of Experience"
      badge={isActive ? 1 : 0}
      onClear={() => {
        setLow(YOE_MIN);
        setHigh(YOE_MAX);
        onChange(0, 0);
      }}
    >
      <DualSlider
        min={YOE_MIN}
        max={YOE_MAX}
        step={YOE_STEP}
        low={low}
        high={high}
        onLowChange={(v) => { setLow(v); commit(v, high); }}
        onHighChange={(v) => { setHigh(v); commit(low, v); }}
        formatLabel={(v) => (v >= YOE_MAX ? '20+' : `${v}y`)}
        labelPrefix="Years of experience"
      />
    </Collapsible>
  );
}

/* ── Main sidebar ────────────────────────────────────────── */

export interface FilterSidebarProps {
  allRecords: FlatSalaryRecord[];
  filters: FilterParams;
  onCompaniesChange: (ids: string[]) => void;
  onLevelsChange: (lvls: string[]) => void;
  onLocationsChange: (locs: string[]) => void;
  onSalaryChange: (min: number, max: number) => void;
  onYoeChange: (min: number, max: number) => void;
  onClearAll: () => void;
  className?: string;
}

export function FilterSidebar({
  allRecords,
  filters,
  onCompaniesChange,
  onLevelsChange,
  onLocationsChange,
  onSalaryChange,
  onYoeChange,
  onClearAll,
  className,
}: FilterSidebarProps) {
  const { companies, levels, locations } = useFilterOptions(allRecords);

  const hasAny =
    filters.companies.length > 0 ||
    filters.levels.length > 0 ||
    filters.locations.length > 0 ||
    filters.salaryMin > 0 ||
    filters.salaryMax > 0 ||
    filters.yoeMin > 0 ||
    filters.yoeMax > 0;

  return (
    <div className={cn('flex flex-col', className)}>
      {/* Sidebar header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
        <span className="text-[13px] font-semibold text-zinc-800 dark:text-zinc-200">Filters</span>
        {hasAny && (
          <button
            onClick={onClearAll}
            className="text-[11px] text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
            aria-label="Clear all filters"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Filter sections */}
      <div className="flex-1 overflow-y-auto">
        <CompanyFilter
          companies={companies}
          selected={filters.companies}
          onChange={onCompaniesChange}
        />
        <LevelFilter
          levels={levels}
          selected={filters.levels}
          onChange={onLevelsChange}
        />
        <LocationFilter
          locations={locations}
          selected={filters.locations}
          onChange={onLocationsChange}
        />
        <SalaryFilter
          salaryMin={filters.salaryMin}
          salaryMax={filters.salaryMax}
          onChange={onSalaryChange}
        />
        <YoeFilter
          yoeMin={filters.yoeMin}
          yoeMax={filters.yoeMax}
          onChange={onYoeChange}
        />
      </div>
    </div>
  );
}
