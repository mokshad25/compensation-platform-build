/**
 * Server-side salary data fetching functions.
 * Called from Server Components and Route Handlers only.
 * Never imported directly into Client Components.
 */
import type { CompRecord, LevelBand } from '@/types/compensation';
import type { FilterState } from '@/types/filters';

// TODO: replace with Supabase client calls
export async function fetchSalaries(_filters: Partial<FilterState>): Promise<CompRecord[]> {
  return [];
}

export async function fetchCompanyLevels(_slug: string, _role?: string): Promise<LevelBand[]> {
  return [];
}
