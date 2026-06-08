/**
 * Comparison basket slice.
 * Holds up to COMPARISON_MAX company:level IDs for the comparison page.
 *
 * IDs format: "{company-slug}:{normalised-level}" e.g. "google:L5"
 * URL is the entry point; this store is the reactive runtime mirror.
 */
import type { StateCreator } from 'zustand';
import type { RootStore } from './index';

export const COMPARISON_MAX = 4;
export const COMPARISON_URL_PARAM = 'ids';

export interface ComparisonSlice {
  comparisonIds: string[];
  addToComparison:    (id: string) => void;
  removeFromComparison: (id: string) => void;
  toggleComparison:   (id: string) => void;
  clearComparison:    () => void;
  canAddToComparison: () => boolean;
  isInComparison:     (id: string) => boolean;
  /** Hydrate from URL param on page load (comma-separated IDs) */
  syncComparisonFromURL: (raw: string | null) => void;
  toComparisonURLParam: () => string;
}

export const createComparisonSlice: StateCreator<
  RootStore,
  [],
  [],
  ComparisonSlice
> = (set, get) => ({
  comparisonIds: [],

  addToComparison: (id) =>
    set((s) => {
      if (s.comparisonIds.length >= COMPARISON_MAX) return s;
      if (s.comparisonIds.includes(id)) return s;
      return { comparisonIds: [...s.comparisonIds, id] };
    }),

  removeFromComparison: (id) =>
    set((s) => ({ comparisonIds: s.comparisonIds.filter((i) => i !== id) })),

  toggleComparison: (id) => {
    const s = get();
    if (s.comparisonIds.includes(id)) {
      s.removeFromComparison(id);
    } else {
      s.addToComparison(id);
    }
  },

  clearComparison: () => set({ comparisonIds: [] }),

  canAddToComparison: () => get().comparisonIds.length < COMPARISON_MAX,

  isInComparison: (id) => get().comparisonIds.includes(id),

  syncComparisonFromURL: (raw) => {
    if (!raw) { set({ comparisonIds: [] }); return; }
    const ids = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, COMPARISON_MAX);
    set({ comparisonIds: ids });
  },

  toComparisonURLParam: () => get().comparisonIds.join(','),
});
