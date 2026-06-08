/**
 * Cross-company level normalisation helpers.
 * Maps company-specific level strings to a canonical L-level for comparison.
 *
 * Extend LEVEL_MAP as new companies are added.
 * This is intentionally centralised — cross-company equivalence must be
 * consistent everywhere it's displayed.
 */
export const LEVEL_MAP: Record<string, string> = {
  // Google
  'L3': 'L3', 'L4': 'L4', 'L5': 'L5', 'L6': 'L6', 'L7': 'L7', 'L8': 'L8',
  // Meta
  'E3': 'L3', 'E4': 'L4', 'E5': 'L5', 'E6': 'L6', 'E7': 'L7',
  // Amazon
  'SDE 1': 'L3', 'SDE 2': 'L4', 'SDE 3': 'L5', 'Principal SDE': 'L6',
  // Microsoft
  'SDE I': 'L3', 'SDE II': 'L4', 'MSFT Senior SDE': 'L5', 'Principal SDE MSFT': 'L6',
  // Indian startups (approximate)
  'SSE': 'L4', 'Senior SDE': 'L5', 'Staff Engineer': 'L6',
};

export function normaliseLevel(companyLevel: string): string {
  return LEVEL_MAP[companyLevel] ?? companyLevel;
}

export function levelToNumber(level: string): number {
  const match = level.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}
