/**
 * Root Zustand store — combines all slices.
 *
 * Usage:
 *   import { useStore } from '@/lib/store';
 *   const { comparisonIds, addToComparison } = useStore();
 *
 * For performance-sensitive consumers, select a slice:
 *   const ids = useStore((s) => s.comparisonIds);   // re-renders only when ids change
 */
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

import { createComparisonSlice, type ComparisonSlice } from './comparisonSlice';
import { createUiSlice, type UiSlice } from './uiSlice';

/* ── Root type ──────────────────────────────────────────────────────── */

export type RootStore = ComparisonSlice & UiSlice;

/* ── Store instance ─────────────────────────────────────────────────── */

export const useStore = create<RootStore>()(
  devtools(
    (...args) => ({
      ...createComparisonSlice(...args),
      ...createUiSlice(...args),
    }),
    { name: 'CompTrack' },
  ),
);

/* ── Selector hooks (colocated for tree-shaking convenience) ────────── */

/** Comparison basket — only re-renders when IDs array changes */
export const useComparison = () =>
  useStore((s) => ({
    ids:                 s.comparisonIds,
    add:                 s.addToComparison,
    remove:              s.removeFromComparison,
    toggle:              s.toggleComparison,
    clear:               s.clearComparison,
    canAdd:              s.canAddToComparison,
    isIn:                s.isInComparison,
    syncFromURL:         s.syncComparisonFromURL,
    toURLParam:          s.toComparisonURLParam,
  }));

/** Sidebar + sheet state */
export const useSidebar = () =>
  useStore((s) => ({
    open:    s.sidebarOpen,
    setOpen: s.setSidebarOpen,
    toggle:  s.toggleSidebar,
  }));

/** Mobile filter sheet */
export const useFilterSheet = () =>
  useStore((s) => ({
    open:    s.filterSheetOpen,
    setOpen: s.setFilterSheetOpen,
    toggle:  s.toggleFilterSheet,
  }));

/** Company profile active tab */
export const useProfileTab = () =>
  useStore((s) => ({
    tab:    s.activeProfileTab,
    setTab: s.setActiveProfileTab,
  }));

/* ── Re-export slice types + constants ─────────────────────────────── */

export type { UiSlice, ActiveTab } from './uiSlice';
export type { ComparisonSlice } from './comparisonSlice';
export { COMPARISON_MAX, COMPARISON_URL_PARAM } from './comparisonSlice';
