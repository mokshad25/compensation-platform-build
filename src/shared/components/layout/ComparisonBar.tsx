'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, GitCompareArrows, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useStore, COMPARISON_MAX } from '@/lib/store';
import { COMPANY_BY_ID } from '@/lib/data/companies';
import { LiveRegion } from '@/shared/components/feedback/LiveRegion';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

function getCompanyName(slug: string): string {
  return COMPANY_BY_ID[slug]?.name ?? slug;
}

function parseId(id: string): { company: string; level: string } {
  const [slug = '', level = ''] = id.split(':');
  return { company: getCompanyName(slug), level };
}

export function ComparisonBar() {
  const ids    = useStore((s) => s.comparisonIds);
  const remove = useStore((s) => s.removeFromComparison);
  const clear  = useStore((s) => s.clearComparison);
  const router = useRouter();

  // Announce add/remove to screen readers
  const prevIds = useRef<string[]>([]);
  const [announcement, setAnnouncement] = useState('');
  useEffect(() => {
    const prev = prevIds.current;
    const added   = ids.find((id) => !prev.includes(id));
    const removed = prev.find((id) => !ids.includes(id));
    if (added) {
      const { company, level } = parseId(added);
      setAnnouncement(`${company} ${level} added to comparison`);
      toast.success(`${company} ${level} added`, { duration: 3000 });
    } else if (removed) {
      const { company, level } = parseId(removed);
      setAnnouncement(`${company} ${level} removed from comparison`);
      toast(`${company} ${level} removed`, { duration: 3000 });
    } else if (ids.length === 0 && prev.length > 0) {
      setAnnouncement('Comparison cleared');
      toast('Comparison cleared', { duration: 3000 });
    }
    prevIds.current = ids;
  }, [ids]);

  // Animate in when items first appear
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (ids.length > 0) setVisible(true);
    else {
      const t = setTimeout(() => setVisible(false), 300);
      return () => clearTimeout(t);
    }
  }, [ids.length]);

  // Escape key clears the bar
  useEffect(() => {
    if (!visible) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') clear();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [visible, clear]);

  const canCompare = ids.length >= 2;

  const handleCompare = () => {
    const param = ids.join(',');
    router.push(`/compare?ids=${encodeURIComponent(param)}`);
  };

  return (
    <AnimatePresence>
    {visible && (
    <motion.div
      role="region"
      aria-label="Comparison selection"
      aria-live="polite"
      aria-atomic="false"
      initial={{ y: '100%' }}
      animate={{ y: ids.length > 0 ? '0%' : '100%' }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', stiffness: 380, damping: 34, mass: 0.9 }}
      className="fixed bottom-0 left-0 right-0 z-50"
    >
      <div className="bg-zinc-900 dark:bg-zinc-800 border-t border-zinc-700 shadow-2xl">
        {/* ── Mobile: condensed ── */}
        <div className="sm:hidden flex items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <GitCompareArrows size={14} className="text-zinc-400 shrink-0" />
            <span className="text-[12px] text-zinc-300 tabular-nums">
              {ids.length} of {COMPARISON_MAX} selected
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={clear}
              className="flex items-center justify-center min-h-[44px] px-3 text-[12px] text-zinc-300 hover:text-zinc-200 transition-colors"
              aria-label="Clear comparison selection"
            >
              Clear
            </button>
            <button
              onClick={handleCompare}
              disabled={!canCompare}
              className={cn(
                'flex items-center gap-1 min-h-[44px] px-4 rounded-lg text-[13px] font-semibold transition-all duration-150',
                canCompare
                  ? 'bg-blue-600 hover:bg-blue-500 text-white'
                  : 'bg-zinc-700 text-zinc-500 cursor-not-allowed',
              )}
            >
              Compare {ids.length}
              {canCompare && <ChevronRight size={13} />}
            </button>
          </div>
        </div>

        {/* ── Desktop: full ── */}
        <div className="hidden sm:flex max-w-7xl mx-auto px-4 py-3 items-center gap-3 flex-wrap">
          <GitCompareArrows size={16} className="text-zinc-400 flex-shrink-0" />

          <div className="flex items-center gap-2 flex-1 flex-wrap">
            {ids.map((id) => {
              const { company, level } = parseId(id);
              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-700 text-zinc-100 text-[12px] font-medium"
                >
                  <span className="text-zinc-400 text-[10px] font-bold uppercase tracking-wide">{level}</span>
                  <span>{company}</span>
                  <button
                    onClick={() => remove(id)}
                    className="ml-0.5 text-zinc-400 hover:text-zinc-200 transition-colors"
                    aria-label={`Remove ${company}`}
                  >
                    <X size={11} strokeWidth={2.5} />
                  </button>
                </span>
              );
            })}
            {ids.length < COMPARISON_MAX && (
              <span className="text-[11px] text-zinc-500 ml-1">
                +{COMPARISON_MAX - ids.length} more
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={clear}
              className="text-[12px] text-zinc-300 hover:text-zinc-200 transition-colors px-2 py-1"
              aria-label="Clear comparison selection"
            >
              Clear
            </button>
            <button
              onClick={handleCompare}
              disabled={!canCompare}
              className={cn(
                'flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-semibold transition-all duration-150',
                canCompare
                  ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/40'
                  : 'bg-zinc-700 text-zinc-500 cursor-not-allowed',
              )}
            >
              Compare {ids.length}
              {canCompare && <ChevronRight size={14} />}
            </button>
          </div>
        </div>
      </div>
      <LiveRegion message={announcement} />
    </motion.div>
    )}
    </AnimatePresence>
  );
}
