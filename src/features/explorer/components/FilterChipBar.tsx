'use client';

import { X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/lib/data/dataUtils';
import type { FilterParams } from '@/lib/filterState';
import { motion, AnimatePresence } from 'framer-motion';

interface FilterChip {
  key: string;
  label: string;
  onRemove: () => void;
}

interface FilterChipBarProps {
  filters: FilterParams;
  searchInput: string;
  companyNames: Map<string, string>;
  onRemoveCompany: (slug: string) => void;
  onRemoveLevel: (lvl: string) => void;
  onRemoveLocation: (loc: string) => void;
  onClearSalary: () => void;
  onClearYoe: () => void;
  onClearSearch: () => void;
  onClearAll: () => void;
  className?: string;
}

const LEVEL_LABEL: Record<string, string> = {
  L3: 'L3 (Junior)',
  L4: 'L4 (Mid)',
  L5: 'L5 (Senior)',
  L6: 'L6 (Staff)',
  L7: 'L7 (Principal)',
};

const chipVariants = {
  initial: { opacity: 0, scale: 0.8, y: -4 },
  animate: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring' as const, stiffness: 400, damping: 22 } },
  exit:    { opacity: 0, scale: 0.75, y: -4, transition: { duration: 0.12 } },
};

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <motion.span
      layout
      variants={chipVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-[12px] text-blue-800 dark:text-blue-300 font-medium"
    >
      {label}
      <button
        onClick={onRemove}
        className="flex-shrink-0 ml-0.5 text-blue-400 hover:text-blue-700 dark:hover:text-blue-200 transition-colors"
        aria-label={`Remove ${label} filter`}
      >
        <X size={10} strokeWidth={2.5} />
      </button>
    </motion.span>
  );
}

export function FilterChipBar({
  filters,
  searchInput,
  companyNames,
  onRemoveCompany,
  onRemoveLevel,
  onRemoveLocation,
  onClearSalary,
  onClearYoe,
  onClearSearch,
  onClearAll,
  className,
}: FilterChipBarProps) {
  const chips: FilterChip[] = [];

  if (searchInput.trim()) {
    chips.push({ key: 'q', label: `"${searchInput.trim()}"`, onRemove: onClearSearch });
  }
  for (const slug of filters.companies) {
    chips.push({ key: `company:${slug}`, label: companyNames.get(slug) ?? slug, onRemove: () => onRemoveCompany(slug) });
  }
  for (const lvl of filters.levels) {
    chips.push({ key: `level:${lvl}`, label: LEVEL_LABEL[lvl] ?? lvl, onRemove: () => onRemoveLevel(lvl) });
  }
  for (const loc of filters.locations) {
    chips.push({ key: `loc:${loc}`, label: loc.toUpperCase(), onRemove: () => onRemoveLocation(loc) });
  }
  if (filters.salaryMin > 0 || filters.salaryMax > 0) {
    const lo = filters.salaryMin > 0 ? formatCurrency(filters.salaryMin, 'INR', true) : '₹0';
    const hi = filters.salaryMax > 0 ? formatCurrency(filters.salaryMax, 'INR', true) : '∞';
    chips.push({ key: 'salary', label: `TC: ${lo} – ${hi}`, onRemove: onClearSalary });
  }
  if (filters.yoeMin > 0 || filters.yoeMax > 0) {
    const lo = filters.yoeMin > 0 ? `${filters.yoeMin}y` : '0y';
    const hi = filters.yoeMax > 0 ? (filters.yoeMax >= 20 ? '20y+' : `${filters.yoeMax}y`) : '∞';
    chips.push({ key: 'yoe', label: `YOE: ${lo} – ${hi}`, onRemove: onClearYoe });
  }

  return (
    <AnimatePresence initial={false}>
      {chips.length > 0 && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1, transition: { duration: 0.18 } }}
          exit={{ height: 0, opacity: 0, transition: { duration: 0.14 } }}
          className={cn(
            'overflow-hidden',
            className,
          )}
        >
          <div className="flex flex-wrap items-center gap-1.5 px-4 md:px-6 py-2.5 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30">
            <AnimatePresence mode="popLayout" initial={false}>
              {chips.map((c) => (
                <Chip key={c.key} label={c.label} onRemove={c.onRemove} />
              ))}
            </AnimatePresence>
            {chips.length > 1 && (
              <motion.button
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClearAll}
                className="text-[11px] text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors ml-1"
              >
                Clear all
              </motion.button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
