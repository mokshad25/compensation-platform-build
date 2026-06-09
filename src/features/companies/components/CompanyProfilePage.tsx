'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { cn } from '@/utils/cn';
import { ErrorBoundary } from '@/shared/components/feedback/ErrorBoundary';
import { NoCompanyData } from '@/shared/components/feedback/EmptyStates';
import { formatCurrency } from '@/lib/data/dataUtils';
import type { FlatSalaryRecord } from '@/lib/data/transforms';
import type { Company } from '@/lib/data/schemas';
import {
  buildSummaryMetrics,
  buildLevelPercentiles,
  buildLocationBreakdown,
  buildLevelStructure,
  getRecentReports,
  type LevelPercentiles,
} from '../utils/companyProfileUtils';
import { formatRelativeTime } from '@/features/explorer/utils/formatSalaryRow';

/* ── Constants ──────────────────────────────────────────── */
const SECTIONS = [
  { id: 'overview',     label: 'Overview'        },
  { id: 'compensation', label: 'Comp by Level'   },
  { id: 'locations',    label: 'Locations'       },
  { id: 'structure',    label: 'Level Structure' },
  { id: 'recent',       label: 'Recent Reports'  },
] as const;

const TIER_META: Record<string, { label: string; cls: string }> = {
  faang:         { label: 'FAANG',   cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'             },
  india_unicorn: { label: 'Unicorn', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
  tier2:         { label: 'Tier 2',  cls: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400'    },
  startup:       { label: 'Startup', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'        },
};

const INDUSTRY_LABEL: Record<string, string> = {
  ecommerce: 'E-Commerce', fintech: 'FinTech', saas: 'SaaS',
  social: 'Social Media', cloud: 'Cloud', delivery: 'Delivery',
  hrtech: 'HRTech', consumer: 'Consumer', infra: 'Infrastructure',
};

/* ── Helpers ────────────────────────────────────────────── */
function fmt(v: number, c: 'INR' | 'USD') { return formatCurrency(v, c, true); }
function pctColor(n: number) {
  return n > 0
    ? 'text-emerald-600 dark:text-emerald-400'
    : n < 0
    ? 'text-rose-500 dark:text-rose-400'
    : 'text-zinc-500';
}

/* ── Scroll-spy hook ────────────────────────────────────── */
function useScrollSpy(ids: readonly string[]) {
  const [active, setActive] = useState<string>(ids[0] ?? '');
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) setActive(visible[0]!.target.id);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [ids]);
  return active;
}

/* ── MetricCard with count-up ───────────────────────────── */
function MetricCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [displayed, setDisplayed] = useState(value);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || animated) return;
    const numMatch = value.match(/^([\D]*)(\d[\d.,KCrL]*)(.*)$/);
    if (!numMatch) { setDisplayed(value); return; }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        obs.disconnect();
        setAnimated(true);
        const [, prefix = '', rawNum = '', suffix = ''] = numMatch;
        const plain = rawNum.replace(/[^0-9.]/g, '');
        const target = parseFloat(plain);
        if (isNaN(target)) { setDisplayed(value); return; }
        const duration = 800;
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          const ease = 1 - Math.pow(1 - t, 3);
          const cur = target * ease;
          setDisplayed(`${prefix}${rawNum.replace(plain, cur.toFixed(plain.includes('.') ? 1 : 0))}${suffix}`);
          if (t < 1) requestAnimationFrame(tick);
          else setDisplayed(value);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.3 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [value, animated]);

  return (
    <div ref={ref} className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-5 py-4">
      <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-500 uppercase tracking-wider mb-1">{label}</p>
      <p className="text-[20px] font-bold text-zinc-900 dark:text-zinc-50 leading-none tabular-nums">{displayed}</p>
      {sub && <p className="text-[11px] text-zinc-500 dark:text-zinc-500 mt-1">{sub}</p>}
    </div>
  );
}

/* ── SectionHead ────────────────────────────────────────── */
function SectionHead({ id, title }: { id: string; title: string }) {
  return (
    <div id={id} className="mb-5 scroll-mt-14 lg:scroll-mt-6">
      <h2 className="text-[16px] font-bold text-zinc-900 dark:text-zinc-50">{title}</h2>
      <div className="h-0.5 w-8 rounded-full bg-blue-500 mt-1.5" />
    </div>
  );
}

/* ── Percentile bar ─────────────────────────────────────── */
function PercentileBar({ lvl, currency }: { lvl: LevelPercentiles; currency: 'INR' | 'USD' }) {
  const lo = lvl.tc_p10;
  const hi = lvl.tc_p90;
  const range = hi - lo || 1;
  const pct = (v: number) =>
    `${Math.max(0, Math.min(100, ((v - lo) / range) * 100)).toFixed(1)}%`;

  const markers = [
    { label: 'P10',    value: lvl.tc_p10,    pos: '0%'               },
    { label: 'P25',    value: lvl.tc_p25,    pos: pct(lvl.tc_p25)    },
    { label: 'Median', value: lvl.tc_median, pos: pct(lvl.tc_median) },
    { label: 'P75',    value: lvl.tc_p75,    pos: pct(lvl.tc_p75)    },
    { label: 'P90',    value: lvl.tc_p90,    pos: '100%'             },
  ] as const;

  return (
    <div>
      <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-5">
        Total Comp Distribution — {lvl.count} report{lvl.count !== 1 ? 's' : ''}
      </p>

      <div className="relative h-10 flex items-center mx-3">
        {/* Track */}
        <div className="absolute inset-x-0 h-2 rounded-full bg-zinc-100 dark:bg-zinc-800" />
        {/* P25–P75 fill */}
        <div
          className="absolute h-2 rounded-full bg-blue-200 dark:bg-blue-900"
          style={{
            left:  pct(lvl.tc_p25),
            right: `${(100 - parseFloat(pct(lvl.tc_p75))).toFixed(1)}%`,
          }}
        />
        {/* P10 / P90 cap lines */}
        {(['0%', '100%'] as const).map((pos, i) => (
          <div
            key={i}
            className="absolute w-0.5 h-4 bg-zinc-300 dark:bg-zinc-600 rounded"
            style={{ left: pos, transform: 'translateX(-50%)' }}
          />
        ))}
        {/* Median dot */}
        <div
          className="absolute w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white dark:border-zinc-950 shadow"
          style={{ left: pct(lvl.tc_median), transform: 'translateX(-50%)' }}
        />
      </div>

      {/* Labels row */}
      <div className="relative h-10 mx-3">
        {markers.map((m) => (
          <div
            key={m.label}
            className="absolute flex flex-col items-center"
            style={{ left: m.pos, transform: 'translateX(-50%)' }}
          >
            <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500">{m.label}</span>
            <span
              className={cn(
                'text-[11px] font-bold whitespace-nowrap',
                m.label === 'Median'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-zinc-600 dark:text-zinc-400',
              )}
            >
              {fmt(m.value, currency)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Overview ───────────────────────────────────────────── */
function OverviewSection({ company, records }: { company: Company; records: FlatSalaryRecord[] }) {
  const metrics = buildSummaryMetrics(records);
  const tier = TIER_META[company.tier];

  return (
    <section>
      <SectionHead id="overview" title="Overview" />

      <div className="flex items-start gap-4 mb-6">
        <div className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-[20px] font-bold text-zinc-700 dark:text-zinc-300 flex-shrink-0 select-none">
          {company.logo_placeholder}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-[22px] font-bold text-zinc-900 dark:text-zinc-50 leading-tight">
              {company.name}
            </h1>
            {tier && (
              <span className={cn('text-[11px] font-semibold px-2 py-0.5 rounded-full', tier.cls)}>
                {tier.label}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap mt-1 text-[12px] text-zinc-500 dark:text-zinc-400">
            {[
              INDUSTRY_LABEL[company.industry] ?? company.industry,
              company.size + ' employees',
              company.hq_location,
              company.founded ? `Founded ${company.founded}` : null,
            ]
              .filter(Boolean)
              .map((item, i, arr) => (
                <span key={i} className="flex items-center gap-2">
                  {item}
                  {i < arr.length - 1 && (
                    <span className="text-zinc-300 dark:text-zinc-700 select-none">·</span>
                  )}
                </span>
              ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Median TC"    value={fmt(metrics.medianTc, metrics.currency)} sub={metrics.currency} />
        <MetricCard label="Levels"       value={String(metrics.levelCount)} sub="tracked" />
        <MetricCard label="Reports"      value={String(metrics.reportCount)} sub="data points" />
        <MetricCard label="Top Location" value={metrics.topLocation} sub="most reports" />
      </div>
    </section>
  );
}

/* ── Compensation by Level ──────────────────────────────── */
function CompensationSection({ records }: { records: FlatSalaryRecord[] }) {
  const levels = buildLevelPercentiles(records);
  const [idx, setIdx] = useState(0);

  if (levels.length === 0) return null;
  const sel = levels[Math.min(idx, levels.length - 1)]!;

  return (
    <section>
      <SectionHead id="compensation" title="Compensation by Level" />

      <div className="flex gap-1.5 flex-wrap mb-4">
        {levels.map((lvl, i) => (
          <button
            key={lvl.normalised_level}
            onClick={() => setIdx(i)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors',
              i === idx
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700',
            )}
          >
            {lvl.level_short_title}
          </button>
        ))}
      </div>

      <p className="text-[12px] text-zinc-500 dark:text-zinc-400 mb-4">{sel.level_title}</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <MetricCard label="Median Base"  value={fmt(sel.base_median,  sel.currency)} />
        <MetricCard label="Median Bonus" value={fmt(sel.bonus_median, sel.currency)} />
        <MetricCard label="Median Stock" value={fmt(sel.stock_median, sel.currency)} sub="annual" />
        <MetricCard label="Median TC"    value={fmt(sel.tc_median,    sel.currency)} />
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-6 py-5">
        <PercentileBar lvl={sel} currency={sel.currency} />
      </div>
    </section>
  );
}

/* ── Location Distribution ──────────────────────────────── */
function LocationSection({ records }: { records: FlatSalaryRecord[] }) {
  const metrics = buildSummaryMetrics(records);
  const locations = buildLocationBreakdown(records, metrics.medianTc);

  if (locations.length === 0) return null;

  return (
    <section>
      <SectionHead id="locations" title="Location Distribution" />
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-950">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-700">
            <tr>
              {['City', 'Reports', 'Median TC', 'vs Company Median'].map((h) => (
                <th
                  key={h}
                  className="px-4 py-2.5 text-left text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {locations.map((loc) => (
              <tr
                key={loc.location_id}
                className="hover:bg-zinc-50/60 dark:hover:bg-zinc-900/40 transition-colors"
              >
                <td className="px-4 py-3 text-[13px] font-medium text-zinc-800 dark:text-zinc-200">{loc.city}</td>
                <td className="px-4 py-3 text-[13px] text-zinc-600 dark:text-zinc-400">{loc.count}</td>
                <td className="px-4 py-3 text-[13px] font-semibold text-zinc-800 dark:text-zinc-200">
                  {fmt(loc.tc_median, loc.currency)}
                </td>
                <td className={cn('px-4 py-3 text-[13px] font-semibold', pctColor(loc.tc_delta_pct))}>
                  {loc.tc_delta_pct > 0 ? '+' : ''}{loc.tc_delta_pct}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ── Level Structure ────────────────────────────────────── */
function StructureSection({ companyId, records }: { companyId: string; records: FlatSalaryRecord[] }) {
  const structure = buildLevelStructure(companyId, records);
  if (structure.length === 0) return null;

  const maxTc = Math.max(...structure.map((l) => l.tc_median));
  const rows = [...structure].reverse(); // highest seniority at top

  return (
    <section>
      <SectionHead id="structure" title="Level Structure" />
      <div className="space-y-2">
        {rows.map((level, i) => {
          const barPct = maxTc > 0 ? (level.tc_median / maxTc) * 100 : 0;
          const isTop = i === 0;
          return (
            <div
              key={level.normalised_level}
              className="relative flex items-center gap-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-3 overflow-hidden"
            >
              {/* Proportional TC fill */}
              <div
                className="absolute left-0 top-0 bottom-0 bg-blue-50 dark:bg-blue-950/20"
                style={{ width: `${barPct}%` }}
              />
              {/* Level badge */}
              <div
                className={cn(
                  'relative z-10 w-14 flex-shrink-0 text-center text-[12px] font-bold px-2 py-1 rounded-lg',
                  isTop
                    ? 'bg-blue-600 text-white'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300',
                )}
              >
                {level.short_title}
              </div>
              {/* Text */}
              <div className="relative z-10 flex-1 min-w-0">
                <p className="text-[12px] font-medium text-zinc-800 dark:text-zinc-200 truncate">{level.title}</p>
                <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
                  {level.yoe_min}–{level.yoe_max} yrs
                  {level.count > 0 && ` · ${level.count} report${level.count !== 1 ? 's' : ''}`}
                </p>
              </div>
              {/* TC value */}
              <div className="relative z-10 text-right flex-shrink-0">
                {level.tc_median > 0 ? (
                  <>
                    <p className="text-[14px] font-bold text-zinc-900 dark:text-zinc-50">
                      {fmt(level.tc_median, level.currency)}
                    </p>
                    <p className="text-[10px] text-zinc-400 dark:text-zinc-500">median TC</p>
                  </>
                ) : (
                  <p className="text-[12px] text-zinc-400">No data</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-center text-[11px] text-zinc-400 dark:text-zinc-500 mt-3">
        ↑ Seniority increases upward
      </p>
    </section>
  );
}

/* ── Recent Reports ─────────────────────────────────────── */
function RecentSection({ records }: { records: FlatSalaryRecord[] }) {
  const recent = getRecentReports(records, 10);
  if (recent.length === 0) return null;

  return (
    <section>
      <SectionHead id="recent" title="Recent Reports" />
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-950">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-700">
            <tr>
              {['Level', 'Location', 'Base', 'Total Comp', 'YOE', 'Reported'].map((h) => (
                <th
                  key={h}
                  className="px-4 py-2.5 text-left text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {recent.map((r) => (
              <tr key={r.id} className="hover:bg-zinc-50/60 dark:hover:bg-zinc-900/40 transition-colors">
                <td className="px-4 py-3">
                  <span className="text-[11px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-1.5 py-0.5 rounded">
                    {r.level_short_title}
                  </span>
                </td>
                <td className="px-4 py-3 text-[12px] text-zinc-600 dark:text-zinc-400">{r.city}</td>
                <td className="px-4 py-3 text-[12px] font-medium text-zinc-800 dark:text-zinc-200">
                  {fmt(r.base_salary, r.currency as 'INR' | 'USD')}
                </td>
                <td className="px-4 py-3 text-[13px] font-bold text-zinc-900 dark:text-zinc-50">
                  {fmt(r.total_compensation, r.currency as 'INR' | 'USD')}
                </td>
                <td className="px-4 py-3 text-[12px] text-zinc-600 dark:text-zinc-400">{r.yoe}y</td>
                <td className="px-4 py-3 text-[12px] text-zinc-400 dark:text-zinc-500">
                  {formatRelativeTime(r.reported_at)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ── Root export ────────────────────────────────────────── */
export interface CompanyProfilePageProps {
  company: Company;
  records: FlatSalaryRecord[];
}

export function CompanyProfilePage({ company, records }: CompanyProfilePageProps) {
  const sectionIds = SECTIONS.map((s) => s.id) as readonly string[];
  const active = useScrollSpy(sectionIds);

  const scrollTo = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* ── Mobile / tablet: horizontal sticky tab row ── */}
      <div className="lg:hidden sticky top-0 z-20 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
        <nav
          className="flex overflow-x-auto gap-0 scrollbar-none"
          aria-label="Page sections"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => scrollTo(s.id)}
              className={cn(
                'flex-none px-4 min-h-[44px] text-[13px] font-medium whitespace-nowrap transition-colors border-b-2',
                active === s.id
                  ? 'border-blue-600 text-blue-700 dark:text-blue-400'
                  : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200',
              )}
              aria-current={active === s.id ? 'true' : undefined}
            >
              {s.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 flex gap-8">

        {/* Sticky sidebar nav (large screens only) */}
        <aside className="hidden lg:block w-44 flex-shrink-0">
          <div className="sticky top-6">
            <p className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-3 px-2">
              On this page
            </p>
            <nav className="flex flex-col gap-0.5">
              {SECTIONS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => scrollTo(s.id)}
                  className={cn(
                    'text-left px-2 py-1.5 rounded-lg text-[12px] font-medium transition-colors',
                    active === s.id
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800',
                  )}
                >
                  {s.label}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main scrollable content */}
        <main className="flex-1 min-w-0 flex flex-col gap-10">
          <ErrorBoundary label="Overview section">
            <OverviewSection     company={company}       records={records} />
          </ErrorBoundary>
          <ErrorBoundary label="Compensation section">
            {records.length === 0
              ? <NoCompanyData companyName={company.name} />
              : <CompensationSection records={records} />}
          </ErrorBoundary>
          <ErrorBoundary label="Locations section">
            <LocationSection records={records} />
          </ErrorBoundary>
          <ErrorBoundary label="Level structure section">
            <StructureSection companyId={company.id} records={records} />
          </ErrorBoundary>
          <ErrorBoundary label="Recent reports section">
            <RecentSection records={records} />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
