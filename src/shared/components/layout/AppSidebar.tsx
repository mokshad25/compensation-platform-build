'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Building2, GitCompareArrows, TrendingUp, Map, Sun, Moon } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useTheme } from '@/shared/components/ThemeProvider';

const NAV_ITEMS = [
  { href: '/explorer',  label: 'Explorer',   Icon: Search           },
  { href: '/companies', label: 'Companies',  Icon: Building2        },
  { href: '/compare',   label: 'Compare',    Icon: GitCompareArrows },
  { href: '/trends',    label: 'Trends',     Icon: TrendingUp       },
  { href: '/level-map', label: 'Level Map',  Icon: Map              },
] as const;

export function AppSidebar() {
  const path = usePathname();
  const { theme, toggle } = useTheme();

  return (
    <aside
      className="hidden md:flex flex-col shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 w-14 lg:w-56 sticky top-0 h-screen overflow-y-auto z-30"
      aria-label="App navigation"
    >
      {/* Logo */}
      <div className="flex items-center h-14 px-3 lg:px-4 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
        <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white text-[13px] font-bold shrink-0 select-none">
          C
        </div>
        <span className="hidden lg:block ml-2.5 text-[14px] font-bold text-zinc-900 dark:text-zinc-50 truncate">
          CompTrack
        </span>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-0.5 p-2 flex-1">
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const active = path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              title={label}
              className={cn(
                'flex items-center gap-2.5 px-2.5 rounded-lg text-[13px] font-medium transition-colors',
                'min-h-[44px]',
                active
                  ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100',
              )}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={18} strokeWidth={active ? 2.5 : 2} className="shrink-0" aria-hidden="true" />
              <span className="hidden lg:block truncate">{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Theme toggle */}
      <div className="p-2 border-t border-zinc-200 dark:border-zinc-800 shrink-0">
        <button
          onClick={toggle}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className={cn(
            'flex items-center gap-2.5 px-2.5 rounded-lg text-[13px] font-medium transition-colors w-full min-h-[44px]',
            'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100',
          )}
        >
          {theme === 'dark'
            ? <Sun size={18} strokeWidth={2} className="shrink-0" aria-hidden="true" />
            : <Moon size={18} strokeWidth={2} className="shrink-0" aria-hidden="true" />
          }
          <span className="hidden lg:block">
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </span>
        </button>
      </div>
    </aside>
  );
}
