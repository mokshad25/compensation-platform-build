'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Building2, GitCompareArrows, TrendingUp } from 'lucide-react';
import { cn } from '@/utils/cn';

const NAV_ITEMS = [
  { href: '/explorer',  label: 'Explorer',  Icon: Search           },
  { href: '/companies', label: 'Companies', Icon: Building2        },
  { href: '/compare',   label: 'Compare',   Icon: GitCompareArrows },
  { href: '/trends',    label: 'Trends',    Icon: TrendingUp       },
] as const;

export function BottomNav() {
  const path = usePathname();

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800"
      aria-label="Primary navigation"
    >
      <div className="flex items-stretch h-14" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const active = path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex-1 flex flex-col items-center justify-center gap-0.5 py-2 min-w-0',
                'min-h-[44px] transition-colors duration-100',
                active
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300',
              )}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 2} aria-hidden="true" />
              <span className="text-[10px] font-medium leading-none tracking-tight">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
