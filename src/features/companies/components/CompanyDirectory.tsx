'use client';

import Link from 'next/link';
import { COMPANIES } from '@/lib/data/companies';
import { flatRecords } from '@/lib/data';
import { cn } from '@/utils/cn';
import { Badge } from '@/design-system/primitives/Badge';
import { MapPin, Users, TrendingUp } from 'lucide-react';
import { formatComp } from '@/features/explorer/utils/formatSalaryRow';

type BadgeVariant = 'brand' | 'primary' | 'success' | 'warning' | 'neutral';

const TIER_BADGE: Record<string, { variant: BadgeVariant; label: string }> = {
  faang:         { variant: 'brand',   label: 'FAANG'   },
  tier2:         { variant: 'primary', label: 'Tier 2'  },
  india_unicorn: { variant: 'success', label: 'Unicorn' },
  startup:       { variant: 'warning', label: 'Startup' },
};

const LOGO_COLORS: Record<string, string> = {
  flipkart:  'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
  swiggy:    'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400',
  cred:      'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
  zepto:     'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400',
  razorpay:  'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  phonepe:   'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400',
  meesho:    'bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-400',
  groww:     'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  google:    'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
  meta:      'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300',
  microsoft: 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400',
  amazon:    'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
  stripe:    'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400',
};

export function CompanyDirectory() {
  const statsByCompany = new Map<string, { count: number; medianTC: number; currency: string }>();
  for (const company of COMPANIES) {
    const records = flatRecords.filter((r) => r.company_id === company.id);
    const tcs = records.map((r) => r.total_compensation).sort((a, b) => a - b);
    const median = tcs.length > 0 ? (tcs[Math.floor(tcs.length / 2)] ?? 0) : 0;
    const currency = records[0]?.currency ?? 'INR';
    statsByCompany.set(company.id, { count: records.length, medianTC: median, currency });
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Companies</h1>
        <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-1">
          {COMPANIES.length} companies · {flatRecords.length} verified salary reports
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {COMPANIES.map((company) => {
          const tier = TIER_BADGE[company.tier];
          const stats = statsByCompany.get(company.id) ?? { count: 0, medianTC: 0, currency: 'INR' };
          const logoColor = LOGO_COLORS[company.id] ?? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300';

          return (
            <Link
              key={company.id}
              href={`/companies/${company.slug}`}
              className={cn(
                'group flex flex-col gap-4 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800',
                'bg-white dark:bg-zinc-950 hover:border-blue-300 dark:hover:border-blue-700',
                'hover:shadow-md transition-all duration-150',
              )}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className={cn('w-10 h-10 rounded-lg flex items-center justify-center text-[11px] font-bold shrink-0', logoColor)}>
                    {company.logo_placeholder}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors truncate">
                      {company.name}
                    </p>
                    <p className="text-[11px] text-zinc-400 capitalize mt-0.5">{company.industry}</p>
                  </div>
                </div>
                {tier && <Badge variant={tier.variant} size="sm">{tier.label}</Badge>}
              </div>

              {/* Meta */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 text-[12px] text-zinc-500 dark:text-zinc-400">
                  <MapPin size={12} aria-hidden="true" />
                  {company.hq_location}
                </div>
                <div className="flex items-center gap-1.5 text-[12px] text-zinc-500 dark:text-zinc-400">
                  <Users size={12} aria-hidden="true" />
                  {company.size} employees · est. {company.founded}
                </div>
              </div>

              {/* Stats footer */}
              <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800">
                <div>
                  <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">Reports</p>
                  <p className="text-[15px] font-bold text-zinc-900 dark:text-zinc-100 mt-0.5 tabular-nums">{stats.count}</p>
                </div>
                {stats.medianTC > 0 && (
                  <div className="text-right">
                    <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide flex items-center justify-end gap-1">
                      <TrendingUp size={10} aria-hidden="true" />
                      Median TC
                    </p>
                    <p className="text-[15px] font-bold text-zinc-900 dark:text-zinc-100 mt-0.5 font-mono tabular-nums">
                      {formatComp(stats.medianTC, stats.currency)}
                    </p>
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
