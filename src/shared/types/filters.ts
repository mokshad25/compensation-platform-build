export interface FilterState {
  companies: string[];
  levels: string[];
  locations: string[];
  yoeMin: number | null;
  yoeMax: number | null;
  tcMin: number | null;
  tcMax: number | null;
  role: string | null;
  query: string;
  sortBy: 'totalComp' | 'base' | 'equity' | 'yoe' | 'submittedAt';
  sortDir: 'asc' | 'desc';
}

export type ActiveFilter = {
  key: keyof FilterState;
  label: string;
  value: string;
};

export const DEFAULT_FILTERS: FilterState = {
  companies: [],
  levels: [],
  locations: [],
  yoeMin: null,
  yoeMax: null,
  tcMin: null,
  tcMax: null,
  role: null,
  query: '',
  sortBy: 'totalComp',
  sortDir: 'desc',
};
