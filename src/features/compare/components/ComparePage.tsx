'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check, Copy, Trash2, Info } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/utils/cn';
import { useStore } from '@/lib/store';
import { formatCurrency } from '@/lib/data/dataUtils';
import type { FlatSalaryRecord } from '@/lib/data/transforms';
import {
  buildComparisonEntries,
  buildLevelGroups,
  computeDeltas,
  type ComparisonEntry,
  type DeltaCell,
} from '../utils/compareUtils';
import {
  getLogoInitials,
  getLogoColorClass,
} from '@/features/explorer/utils/formatSalaryRow';

/* ── Tier badge config ──────────────────────────────────── */
const TIER_BADGE: Record<string, { bg: string; label: string }> = {
  faang:         { bg: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',      label: 'FAANG'   },
  tier2:         { bg: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400', label: 'Tier 2' },
  india_unicorn: { bg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', label: 'Unicorn' },
  startup:       { bg: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',  label: 'Startup' },
};

/* ── Delta cell component ───────────────────────────────── */
function DeltaBadge({ cell, currency }: { cell: DeltaCell; currency: 'INR' | 'USD' }) {
  if (cell.value === 0) {
    return <div className="rounded-xl px-4 py-3 text-center"><span className="text-zinc-400 dark:text-zinc-600">—</span></div>;
  }
  return (
    <div className={cn(
      'rounded-xl px-4 py-3 text-center',
      cell.isMax
        ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800'
        : 'bg-zinc-50 dark:bg-zinc-900/60',
    )}>
      <div className={cn(
        'text-[14px] font-bold',
        cell.isMax ? 'text-emerald-700 dark:text-emerald-400' : 'text-zinc-800 dark:text-zinc-200',
      )}>
        {formatCurrency(cell.value, currency, true)}
      </div>
      <div className={cn(
        'text-[11px] font-semibold mt-0.5',
        cell.isMax ? 'text-emerald-600 dark:text-emerald-500' : 'text-rose-500 dark:text-rose-400',
      )}>
        {cell.isMax ? '+0%' : `${cell.deltaPercent}%`}
      </div>
    </div>
  );
}

/* ── Metric row ─────────────────────────────────────────── */
function MetricRow({
  label, tooltip, values, currencies, offerValue, showOffer,
}: {
  label: string;
  tooltip?: string;
  values: (number | null)[];
  currencies: ('INR' | 'USD')[];
  offerValue: number | null;
  showOffer: boolean;
}) {
  const allValues    = showOffer ? [...values, offerValue]   : values;
  const allCurrencies = showOffer ? [...currencies, currencies[0] ?? 'INR'] : currencies;
  const sameCurrency = new Set(currencies).size === 1;

  const deltas = sameCurrency
    ? computeDeltas(allValues)
    : allValues.map((v): DeltaCell => ({ value: v ?? 0, isMax: false, deltaPercent: 0 }));

  return (
    <div
      className="grid border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50/30 dark:hover:bg-zinc-900/20 transition-colors"
      style={{ gridTemplateColumns: `180px repeat(${allValues.length}, 1fr)` }}
    >
      <div className="flex items-center gap-1.5 px-4 py-2 sticky left-0 z-10 bg-white dark:bg-zinc-950 border-r border-zinc-100 dark:border-zinc-800">
        <span className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400">{label}</span>
        {tooltip && (
          <span title={tooltip} className="text-zinc-300 dark:text-zinc-600 cursor-help flex-shrink-0">
            <Info size={11} />
          </span>
        )}
        {!sameCurrency && (
          <span title="Mixed currencies — delta not shown" className="text-amber-400 cursor-help flex-shrink-0">
            <Info size={11} />
          </span>
        )}
      </div>
      {deltas.map((cell, i) => (
        <div key={i} className="px-2 py-2">
          {sameCurrency ? (
            <DeltaBadge cell={cell} currency={allCurrencies[i] ?? 'INR'} />
          ) : (
            <div className="rounded-xl px-4 py-3 text-center bg-zinc-50 dark:bg-zinc-900/60">
              <div className="text-[14px] font-bold text-zinc-800 dark:text-zinc-200">
                {(cell.value ?? 0) > 0 ? formatCurrency(cell.value, allCurrencies[i] ?? 'INR', true) : '—'}
              </div>
              <div className="text-[10px] text-zinc-400 mt-0.5">{allCurrencies[i]}</div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ── Text row ───────────────────────────────────────────── */
function TextRow({ label, values, showOffer }: { label: string; values: string[]; showOffer: boolean }) {
  const all = showOffer ? [...values, '—'] : values;
  return (
    <div
      className="grid border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50/30 dark:hover:bg-zinc-900/20 transition-colors"
      style={{ gridTemplateColumns: `180px repeat(${all.length}, 1fr)` }}
    >
      <div className="flex items-center px-4 py-2 sticky left-0 z-10 bg-white dark:bg-zinc-950 border-r border-zinc-100 dark:border-zinc-800">
        <span className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400">{label}</span>
      </div>
      {all.map((v, i) => (
        <div key={i} className="px-2 py-2">
          <div className="rounded-xl px-4 py-3 text-center bg-zinc-50 dark:bg-zinc-900/60">
            <span className="text-[13px] text-zinc-700 dark:text-zinc-300">{v}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Company header cell ────────────────────────────────── */
function CompanyHeader({ entry, onRemove }: { entry: ComparisonEntry; onRemove: () => void }) {
  const tier = TIER_BADGE[entry.company_tier];
  return (
    <div className="relative flex flex-col items-center gap-1.5 px-3 py-4 text-center">
      <button
        onClick={onRemove}
        className="absolute top-2 right-2 text-zinc-300 dark:text-zinc-600 hover:text-rose-400 transition-colors"
        aria-label={`Remove ${entry.company_name}`}
      >
        <Trash2 size={12} />
      </button>
      <div className={cn(
        'w-10 h-10 rounded-xl flex items-center justify-center text-[13px] font-bold',
        getLogoColorClass(entry.company_slug),
      )}>
        {getLogoInitials(entry.company_name, entry.company_slug)}
      </div>
      <div>
        <div className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">{entry.company_name}</div>
        <div className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400">{entry.level_short_title}</div>
        <div className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">{entry.city}</div>
      </div>
      {tier && (
        <span className={cn('text-[10px] font-semibold px-1.5 py-0.5 rounded-full', tier.bg)}>
          {tier.label}
        </span>
      )}
    </div>
  );
}

/* ── Level equivalence banner ───────────────────────────── */
function LevelEquivalenceBanner({ entries }: { entries: ComparisonEntry[] }) {
  const groups = buildLevelGroups(entries);
  if (groups.length === 0) return null;
  return (
    <div className="mx-4 md:mx-6 my-4 p-4 rounded-xl border border-blue-100 dark:border-blue-900/40 bg-blue-50/60 dark:bg-blue-950/20">
      <p className="text-[10px] font-semibold text-blue-500 dark:text-blue-400 uppercase tracking-wider mb-2">
        Level Equivalence
      </p>
      <div className="flex flex-col gap-1.5">
        {groups.map((group) => (
          <div key={group.normalised_level} className="flex items-center gap-2 flex-wrap">
            <span className="w-8 text-center text-[11px] font-bold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/60 rounded px-1 py-0.5">
              {group.normalised_level}
            </span>
            <span className="text-zinc-300 dark:text-zinc-600 text-[12px]">≈</span>
            {group.members.map((m, i) => (
              <span key={i} className="text-[12px] text-zinc-700 dark:text-zinc-300">
                {m.company_name} <span className="font-semibold">{m.short_title}</span>
                {i < group.members.length - 1 && <span className="mx-1 text-zinc-300 dark:text-zinc-600">·</span>}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Offer header cell ──────────────────────────────────── */
function OfferHeader({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col items-center gap-1.5 px-3 py-4 text-center">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 text-base font-bold">?</div>
      <div>
        <div className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">Your Offer</div>
        <div className="mt-2">
          <input
            type="number"
            placeholder="e.g. 5000000"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full text-center text-[12px] px-2 py-1.5 rounded-lg border border-violet-300 dark:border-violet-700 bg-violet-50 dark:bg-violet-950/30 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
          />
          <p className="text-[10px] text-zinc-400 mt-0.5">Annual TC</p>
        </div>
      </div>
    </div>
  );
}

/* ── Mobile card view ───────────────────────────────────── */
const METRIC_ROWS: { label: string; key: keyof ComparisonEntry; isText?: boolean }[] = [
  { label: 'Base Salary',     key: 'base_salary'        },
  { label: 'Annual Bonus',    key: 'annual_bonus'       },
  { label: 'Annual Stock',    key: 'stock_value_annual' },
  { label: 'Total Comp',      key: 'total_compensation' },
  { label: 'CoL-Adjusted TC', key: 'col_adjusted_tc'   },
  { label: 'Location',        key: 'city',   isText: true },
  { label: 'Sample Size',     key: 'record_count', isText: true },
];

function MobileCompareCards({
  entries,
  currencies,
  onRemove,
}: {
  entries: ComparisonEntry[];
  currencies: ('INR' | 'USD')[];
  onRemove: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4 px-4 py-4">
      {entries.map((entry, i) => {
        const tier = TIER_BADGE[entry.company_tier];
        const currency = currencies[i] ?? 'INR';
        return (
          <div
            key={entry.id}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden"
          >
            {/* Card header */}
            <div className="flex items-start gap-3 px-4 py-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className={cn(
                'w-10 h-10 rounded-xl flex items-center justify-center text-[13px] font-bold shrink-0',
                getLogoColorClass(entry.company_slug),
              )}>
                {getLogoInitials(entry.company_name, entry.company_slug)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[14px] font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                  {entry.company_name}
                </div>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  <span className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400">
                    {entry.level_short_title}
                  </span>
                  <span className="text-zinc-300 dark:text-zinc-600 text-[10px]">·</span>
                  <span className="text-[11px] text-zinc-400 dark:text-zinc-500">{entry.city}</span>
                  {tier && (
                    <span className={cn('text-[10px] font-semibold px-1.5 py-0.5 rounded-full', tier.bg)}>
                      {tier.label}
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => onRemove(entry.id)}
                className="flex items-center justify-center w-11 h-11 -mr-2 -mt-2 text-zinc-300 dark:text-zinc-600 hover:text-rose-400 transition-colors shrink-0"
                aria-label={`Remove ${entry.company_name}`}
              >
                <Trash2 size={14} />
              </button>
            </div>

            {/* Metric rows */}
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {METRIC_ROWS.map(({ label, key, isText }) => {
                const raw = entry[key];
                const display = isText
                  ? key === 'record_count' ? `${raw} reports` : String(raw ?? '—')
                  : typeof raw === 'number' && raw > 0
                    ? formatCurrency(raw, currency, true)
                    : '—';
                return (
                  <div key={label} className="flex items-center justify-between px-4 py-2.5">
                    <span className="text-[12px] text-zinc-500 dark:text-zinc-400">{label}</span>
                    <span className={cn(
                      'text-[13px] font-semibold tabular-nums',
                      label === 'Total Comp'
                        ? 'text-zinc-900 dark:text-zinc-50'
                        : 'text-zinc-700 dark:text-zinc-300',
                    )}>
                      {display}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

import { EmptyComparison } from '@/shared/components/feedback/EmptyStates';
import { ErrorBoundary } from '@/shared/components/feedback/ErrorBoundary';

/* ── Main ───────────────────────────────────────────────── */
export function ComparePage({ allRecords }: { allRecords: FlatSalaryRecord[] }) {
  const ids         = useStore((s) => s.comparisonIds);
  const syncFromURL = useStore((s) => s.syncComparisonFromURL);
  const removeId    = useStore((s) => s.removeFromComparison);
  const params      = useSearchParams();

  useEffect(() => {
    const urlIds = params.get('ids');
    if (urlIds && ids.length === 0) syncFromURL(urlIds);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [offerInput, setOfferInput] = useState('');
  const [copied, setCopied]         = useState(false);

  const entries = useMemo(() => buildComparisonEntries(ids, allRecords), [ids, allRecords]);
  const currencies = entries.map((e) => e.currency);

  const offerTc   = offerInput ? parseInt(offerInput, 10) : null;
  const showOffer = !!offerInput && !isNaN(offerTc ?? NaN) && (offerTc ?? 0) > 0;
  const colCount  = entries.length + (showOffer ? 1 : 0);

  const handleShare = useCallback(() => {
    const url = `${window.location.origin}/compare?ids=${encodeURIComponent(ids.join(','))}`;
    void navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success('Share link copied to clipboard', { duration: 3000 });
    });
  }, [ids]);

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      {/* Page header */}
      <div className="flex items-center justify-between gap-4 px-4 md:px-6 py-5 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Comparison</h1>
          <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-0.5">
            {entries.length > 0
              ? `${entries.length} role${entries.length > 1 ? 's' : ''} · median values`
              : 'Select roles from the Explorer to compare'}
          </p>
        </div>
        {entries.length >= 2 && (
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg border border-zinc-200 dark:border-zinc-700 text-[12px] font-medium text-zinc-600 dark:text-zinc-400 hover:border-zinc-400 transition-colors"
          >
            {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
            {copied ? 'Copied!' : 'Share'}
          </button>
        )}
      </div>

      {entries.length === 0 ? <EmptyComparison /> : (
        <ErrorBoundary label="Comparison engine" className="mx-4 md:mx-6 my-6">
        <>
          {/* Level equivalence */}
          <LevelEquivalenceBanner entries={entries} />

          {/* ── Mobile: stacked cards ── */}
          <div className="md:hidden">
            <MobileCompareCards
              entries={entries}
              currencies={currencies}
              onRemove={removeId}
            />
          </div>

          {/* ── Desktop: scrollable matrix ── */}
          <div className="hidden md:block overflow-x-auto pb-6">
            <div style={{ minWidth: `${180 + colCount * 180}px` }}>

              {/* Sticky header row */}
              <div
                className="grid sticky top-0 z-20 bg-white dark:bg-zinc-950 border-b-2 border-zinc-200 dark:border-zinc-800 shadow-sm"
                style={{ gridTemplateColumns: `180px repeat(${colCount}, 1fr)` }}
              >
                {/* Corner */}
                <div className="sticky left-0 z-30 bg-white dark:bg-zinc-950 border-r border-zinc-100 dark:border-zinc-800 flex items-end px-4 pb-3">
                  <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Role</span>
                </div>
                {entries.map((entry) => (
                  <CompanyHeader key={entry.id} entry={entry} onRemove={() => removeId(entry.id)} />
                ))}
                {showOffer && (
                  <OfferHeader value={offerInput} onChange={setOfferInput} />
                )}
              </div>

              {/* Metric rows */}
              <MetricRow label="Base Salary"      values={entries.map((e) => e.base_salary)}         currencies={currencies} offerValue={null}         showOffer={showOffer} />
              <MetricRow label="Annual Bonus"     values={entries.map((e) => e.annual_bonus)}        currencies={currencies} offerValue={null}         showOffer={showOffer} />
              <MetricRow label="Annual Stock"     values={entries.map((e) => e.stock_value_annual)}  currencies={currencies} offerValue={null}         showOffer={showOffer} />
              <MetricRow label="Total Comp"       values={entries.map((e) => e.total_compensation)}  currencies={currencies} offerValue={offerTc}      showOffer={showOffer} />
              <MetricRow
                label="CoL-Adjusted TC"
                tooltip="Normalized to Bengaluru purchasing power (CoL index 28)"
                values={entries.map((e) => e.col_adjusted_tc)}
                currencies={currencies}
                offerValue={null}
                showOffer={showOffer}
              />
              <TextRow label="YOE Range"    values={entries.map((e) => `${e.yoe_min}–${e.yoe_max} yrs`)} showOffer={showOffer} />
              <TextRow label="Location"     values={entries.map((e) => e.city)}                            showOffer={showOffer} />
              <TextRow label="Sample Size"  values={entries.map((e) => `${e.record_count} reports`)}       showOffer={showOffer} />

              {/* Offer input prompt (when not yet entered) */}
              {!showOffer && (
                <div
                  className="grid border-b border-zinc-100 dark:border-zinc-800"
                  style={{ gridTemplateColumns: `180px 1fr` }}
                >
                  <div className="flex items-center px-4 py-3 sticky left-0 z-10 bg-white dark:bg-zinc-950 border-r border-zinc-100 dark:border-zinc-800">
                    <span className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400">Your Offer</span>
                  </div>
                  <div className="col-span-full px-4 py-3 flex items-center" style={{ gridColumn: `2 / -1` }}>
                    <input
                      type="number"
                      placeholder="Enter your offer TC to compare (e.g. 5000000)…"
                      value={offerInput}
                      onChange={(e) => setOfferInput(e.target.value)}
                      className="w-full max-w-sm text-[12px] px-3 py-1.5 rounded-lg border border-dashed border-violet-300 dark:border-violet-800 bg-violet-50/50 dark:bg-violet-950/20 text-zinc-600 dark:text-zinc-400 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-violet-500"
                    />
                  </div>
                </div>
              )}

            </div>
          </div>
        </>
        </ErrorBoundary>
      )}
    </div>
  );
}
