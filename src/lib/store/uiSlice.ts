/**
 * UI state slice.
 * Holds ephemeral UI state that should NOT survive a page refresh:
 * sidebar open/close, active tabs, mobile sheet state.
 */
import type { StateCreator } from 'zustand';
import type { RootStore } from './index';

export type ActiveTab = 'overview' | 'levels' | 'benefits' | 'reviews';

export interface UiSlice {
  /** Whether the left filter sidebar is expanded */
  sidebarOpen: boolean;
  /** Currently active tab on Company Profile page */
  activeProfileTab: ActiveTab;
  /** Whether the mobile filter sheet is open */
  filterSheetOpen: boolean;
  /** Whether the comparison bar (bottom) is expanded */
  comparisonBarExpanded: boolean;

  setSidebarOpen:          (open: boolean) => void;
  toggleSidebar:           () => void;
  setActiveProfileTab:     (tab: ActiveTab) => void;
  setFilterSheetOpen:      (open: boolean) => void;
  toggleFilterSheet:       () => void;
  setComparisonBarExpanded:(expanded: boolean) => void;
}

export const createUiSlice: StateCreator<RootStore, [], [], UiSlice> = (set) => ({
  sidebarOpen:          true,
  activeProfileTab:     'overview',
  filterSheetOpen:      false,
  comparisonBarExpanded: false,

  setSidebarOpen:       (open) => set({ sidebarOpen: open }),
  toggleSidebar:        () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

  setActiveProfileTab:  (tab) => set({ activeProfileTab: tab }),

  setFilterSheetOpen:   (open) => set({ filterSheetOpen: open }),
  toggleFilterSheet:    () => set((s) => ({ filterSheetOpen: !s.filterSheetOpen })),

  setComparisonBarExpanded: (expanded) => set({ comparisonBarExpanded: expanded }),
});
