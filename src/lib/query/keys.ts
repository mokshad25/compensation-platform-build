import type { FilterState } from '@/types/filters';

/**
 * Query key factory — centralised to prevent cache key drift.
 * Every React Query call must use these keys, never inline strings.
 */
export const queryKeys = {
  salaries: {
    all:     () => ['salaries'] as const,
    list:    (filters: Partial<FilterState>) => ['salaries', 'list', filters] as const,
    detail:  (id: string) => ['salaries', 'detail', id] as const,
  },
  company: {
    all:     () => ['companies'] as const,
    list:    (query?: string) => ['companies', 'list', query ?? ''] as const,
    profile: (slug: string) => ['companies', 'profile', slug] as const,
    levels:  (slug: string, role?: string) => ['companies', 'levels', slug, role ?? 'SWE'] as const,
  },
  compare: {
    session: (ids: string[]) => ['compare', ...ids.slice().sort()] as const,
  },
  levels: {
    map: () => ['levels', 'map'] as const,
  },
  trends: {
    data: (role: string, geo: string) => ['trends', role, geo] as const,
  },
} as const;
