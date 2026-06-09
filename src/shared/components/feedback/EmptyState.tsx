'use client';

import { Search } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button } from '@/design-system/primitives/Button';

export interface EmptyStateProps {
  title?: string;
  description?: string;
  onClearFilters?: () => void;
  className?: string;
}

export function EmptyState({
  title = 'No results found',
  description = 'Your current filters didn\'t match any salary records. Try broadening your search or clearing some filters.',
  onClearFilters,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-20 px-6 text-center',
        className,
      )}
    >
      {/* Illustration */}
      <div className="relative mb-6">
        <div className="w-20 h-20 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
          <Search className="text-zinc-400 dark:text-zinc-500" size={36} strokeWidth={1.25} />
        </div>
        {/* Decorative dots */}
        <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <span className="absolute -bottom-1 -left-1.5 w-2 h-2 rounded-full bg-zinc-200 dark:bg-zinc-700" />
      </div>

      <h3 className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
        {title}
      </h3>

      <p className="text-[13px] text-zinc-500 dark:text-zinc-400 max-w-[340px] leading-relaxed mb-6">
        {description}
      </p>

      {onClearFilters && (
        <Button variant="secondary" size="sm" onClick={onClearFilters}>
          Clear all filters
        </Button>
      )}
    </div>
  );
}
