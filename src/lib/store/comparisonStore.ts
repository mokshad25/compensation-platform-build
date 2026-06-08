/**
 * Comparison session store.
 * IDs format: "company-slug:level" e.g. "google:L5", "meta:E5"
 *
 * URL is the source of truth on page load.
 * Store is a reactive mirror for cross-component access without prop drilling.
 *
 * NOTE: This file must NOT import from features/. It is consumed by shared/hooks/.
 */

// Minimal store interface — implement with Zustand in next phase.
// Stub kept as interface-only so the type contract is established now.

export interface ComparisonSession {
  ids: string[];
  maxItems: number;
}

export interface ComparisonActions {
  add: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  canAdd: () => boolean;
  syncFromURL: (idsParam: string | null) => void;
  toURLParam: () => string;
}

export type ComparisonStore = ComparisonSession & ComparisonActions;

export const COMPARISON_MAX = 4;
export const COMPARISON_URL_PARAM = 'ids';
