import type { FlatSalaryRecord } from '@/lib/data/transforms';

export type ExplorerRow = FlatSalaryRecord;

export interface SortEntry {
  id: string;
  desc: boolean;
}

export interface ExplorerTableState {
  sorting: SortEntry[];
  columnVisibility: Record<string, boolean>;
  pagination: {
    pageIndex: number;
    pageSize: number;
  };
}
