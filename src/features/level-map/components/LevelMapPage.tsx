'use client';

import { COMPANIES } from '@/lib/data/companies';
import { LEVELS } from '@/lib/data/levels';
import { flatRecords } from '@/lib/data';
import { cn } from '@/utils/cn';
import { formatComp } from '@/features/explorer/utils/formatSalaryRow';
import Link from 'next/link';

const NORM_LEVELS = ['L3', 'L4', 'L5', 'L6', 'L7'] as const;
const LEVEL_LABELS: Record<string, string> = {
  L3: 'L3 · Junior',
  L4: 'L4 · Mid',
  L5: 'L5 · Senior',
  L6: 'L6 · Staff',
  L7: 'L7 · Principal',
};

export function LevelMapPage() {
  // Build: companyId → normLevel → { shortTitle, medianTC, currency }
  type CellData = { shortTitle: string; medianTC: number; currency: string };
  const grid = new Map<string, Map<string, CellData>>();

  for (const company of COMPANIES) {
    const compMap = new Map<string, CellData>();
    for (const normLevel of NORM_LEVELS) {
      const level = LEVELS.find((l) => l.company_id === company.id && l.normalised_level === normLevel);
      if (!level) continue;
      const records = flatRecords.filter((r) => r.company_id === company.id && r.normalised_level === normLevel);
      const tcs = records.map((r) => r.total_compensation).sort((a, b) => a - b);
      const medianTC = tcs.length > 0 ? (tcs[Math.floor(tcs.length / 2)] ?? 0) : 0;
      const currency = records[0]?.currency ?? 'INR';
      compMap.set(normLevel, { shortTitle: level.short_title, medianTC, currency });
    }
    grid.set(company.id, compMap);
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Level Map</h1>
        <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-1">
          How each company names each engineering level, with median total compensation.
        </p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-2 mb-5">
        {NORM_LEVELS.map((l) => (
          <span key={l} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
            {LEVEL_LABELS[l]}
          </span>
        ))}
      </div>

      {/* Scrollable table */}
      <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
        <table className="w-full min-w-[700px] border-collapse text-sm">
          <thead className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-700">
            <tr>
              <th className="py-3 px-4 text-left text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide whitespace-nowrap sticky left-0 bg-zinc-50 dark:bg-zinc-900">
                Company
              </th>
              {NORM_LEVELS.map((l) => (
                <th key={l} className="py-3 px-4 text-center text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide whitespace-nowrap">
                  {l}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPANIES.map((company, i) => {
              const compMap = grid.get(company.id);
              return (
                <tr
                  key={company.id}
                  className={cn(
                    'border-b border-zinc-100 dark:border-zinc-800/80 hover:bg-blue-50/30 dark:hover:bg-zinc-800/40 transition-colors',
                    i === COMPANIES.length - 1 && 'border-b-0',
                  )}
                >
                  <td className="py-3 px-4 sticky left-0 bg-white dark:bg-zinc-950">
                    <Link
                      href={`/companies/${company.slug}`}
                      className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100 hover:text-blue-700 dark:hover:text-blue-400 transition-colors whitespace-nowrap"
                    >
                      {company.name}
                    </Link>
                  </td>
                  {NORM_LEVELS.map((normLevel) => {
                    const cell = compMap?.get(normLevel);
                    return (
                      <td key={normLevel} className="py-3 px-4 text-center">
                        {cell ? (
                          <div className="flex flex-col items-center gap-0.5">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                              {cell.shortTitle}
                            </span>
                            {cell.medianTC > 0 && (
                              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                                {formatComp(cell.medianTC, cell.currency)}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[12px] text-zinc-300 dark:text-zinc-700">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-[11px] text-zinc-400 dark:text-zinc-500">
        Median TC shown where ≥1 report exists. All values in native currency (₹ INR / $ USD).
      </p>
    </div>
  );
}
