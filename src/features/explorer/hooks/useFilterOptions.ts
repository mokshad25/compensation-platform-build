'use client';

import { useMemo } from 'react';
import type { FlatSalaryRecord } from '@/lib/data/transforms';

export interface CompanyOption {
  id: string;
  name: string;
  tier: string;
  count: number;
}

export interface NormLevelOption {
  normalised_level: string;
  levelNum: number;
  count: number;
}

export interface LocationOption {
  id: string;
  city: string;
  geo: string;
  count: number;
}

export interface FilterOptions {
  companies: CompanyOption[];
  levels: NormLevelOption[];
  locations: LocationOption[];
  salaryRange: { min: number; max: number };
}

const GEO_LABEL: Record<string, string> = {
  india:        'India',
  remote_india: 'Remote',
  us:           'North America',
};

export const GEO_ORDER = ['india', 'us', 'remote_india'] as const;

export function geoLabel(geo: string): string {
  return GEO_LABEL[geo] ?? geo;
}

function normLevelToNum(lvl: string): number {
  const n = parseInt(lvl.replace(/\D/g, ''), 10);
  return isNaN(n) ? 99 : n;
}

export function useFilterOptions(allRecords: FlatSalaryRecord[]): FilterOptions {
  return useMemo(() => {
    const compCounts  = new Map<string, number>();
    const compMeta    = new Map<string, { name: string; tier: string }>();
    const levelCounts = new Map<string, number>();
    const locCounts   = new Map<string, number>();
    const locMeta     = new Map<string, { city: string; geo: string }>();

    let salMin = Infinity;
    let salMax = 0;

    for (const r of allRecords) {
      compCounts.set(r.company_slug, (compCounts.get(r.company_slug) ?? 0) + 1);
      if (!compMeta.has(r.company_slug)) {
        compMeta.set(r.company_slug, { name: r.company_name, tier: r.company_tier });
      }

      levelCounts.set(r.normalised_level, (levelCounts.get(r.normalised_level) ?? 0) + 1);

      locCounts.set(r.location_id, (locCounts.get(r.location_id) ?? 0) + 1);
      if (!locMeta.has(r.location_id)) {
        locMeta.set(r.location_id, { city: r.city, geo: r.geo });
      }

      if (r.total_compensation < salMin) salMin = r.total_compensation;
      if (r.total_compensation > salMax) salMax = r.total_compensation;
    }

    const companies = [...compCounts.entries()]
      .map(([slug, count]) => ({ id: slug, ...compMeta.get(slug)!, count }))
      .sort((a, b) => b.count - a.count);

    const levels = [...levelCounts.entries()]
      .map(([lvl, count]) => ({
        normalised_level: lvl,
        levelNum: normLevelToNum(lvl),
        count,
      }))
      .sort((a, b) => a.levelNum - b.levelNum);

    const locations = [...locCounts.entries()]
      .map(([id, count]) => ({ id, ...locMeta.get(id)!, count }))
      .sort((a, b) => {
        const ao = GEO_ORDER.indexOf(a.geo as typeof GEO_ORDER[number]);
        const bo = GEO_ORDER.indexOf(b.geo as typeof GEO_ORDER[number]);
        return (ao === -1 ? 99 : ao) - (bo === -1 ? 99 : bo);
      });

    return {
      companies,
      levels,
      locations,
      salaryRange: {
        min: salMin === Infinity ? 0 : Math.floor(salMin / 50_000) * 50_000,
        max: Math.ceil(salMax / 50_000) * 50_000,
      },
    };
  }, [allRecords]);
}
