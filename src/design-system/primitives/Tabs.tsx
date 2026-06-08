'use client';

/**
 * Tabs — Controlled and uncontrolled tab navigation.
 * Compound: Tabs, Tabs.List, Tabs.Tab, Tabs.Panel
 *
 * @example
 * // Uncontrolled
 * <Tabs defaultValue="ic">
 *   <Tabs.List>
 *     <Tabs.Tab value="ic">IC Track</Tabs.Tab>
 *     <Tabs.Tab value="mgr">Manager Track</Tabs.Tab>
 *   </Tabs.List>
 *   <Tabs.Panel value="ic">…IC content…</Tabs.Panel>
 *   <Tabs.Panel value="mgr">…Manager content…</Tabs.Panel>
 * </Tabs>
 *
 * // Controlled
 * <Tabs value={tab} onValueChange={setTab}>…</Tabs>
 *
 * @storybook
 * - Controlled vs uncontrolled
 * - underline variant (default) vs pills
 * - Disabled individual tabs
 * - With badge count in tab label
 */

import {
  createContext, useContext, useState, useId,
  type ReactNode,
} from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/utils/cn';

/* ── Context ───────────────────────────────────────────────────────────── */

interface TabsCtx {
  value: string;
  onChange: (v: string) => void;
  variant: 'underline' | 'pills';
  baseId: string;
}

const TabsContext = createContext<TabsCtx | null>(null);

function useTabsContext() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('<Tabs.Tab> must be inside <Tabs>');
  return ctx;
}

/* ── Tabs root ─────────────────────────────────────────────────────────── */

export interface TabsProps {
  /** Controlled active tab */
  value?: string;
  /** Default tab for uncontrolled mode */
  defaultValue?: string;
  /** Called when active tab changes */
  onValueChange?: (value: string) => void;
  /**
   * @prop variant
   * underline — bottom border indicator (default; Linear-style)
   * pills     — filled background indicator (Stripe-style)
   */
  variant?: 'underline' | 'pills';
  children: ReactNode;
  className?: string;
}

function Tabs({
  value: controlledValue,
  defaultValue,
  onValueChange,
  variant = 'underline',
  children,
  className,
}: TabsProps) {
  const baseId = useId();
  const [internalValue, setInternalValue] = useState(defaultValue ?? '');

  const isControlled = controlledValue !== undefined;
  const value        = isControlled ? controlledValue : internalValue;

  const onChange = (v: string) => {
    if (!isControlled) setInternalValue(v);
    onValueChange?.(v);
  };

  return (
    <TabsContext.Provider value={{ value, onChange, variant, baseId }}>
      <div className={cn('flex flex-col', className)}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

/* ── Tabs.List ─────────────────────────────────────────────────────────── */

const listVariants = cva('flex items-center', {
  variants: {
    variant: {
      underline: 'border-b border-zinc-200 dark:border-zinc-800 gap-0',
      pills:     'gap-1 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-[6px]',
    },
  },
});

interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {}

function TabsList({ className, children, ...props }: TabsListProps) {
  const { variant } = useTabsContext();
  return (
    <div role="tablist" className={cn(listVariants({ variant }), className)} {...props}>
      {children}
    </div>
  );
}

/* ── Tabs.Tab ──────────────────────────────────────────────────────────── */

const tabVariants = cva(
  ['inline-flex items-center gap-1.5 font-medium select-none cursor-pointer',
   'transition-all duration-[150ms]',
   'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00236f] focus-visible:ring-offset-1',
   'disabled:opacity-40 disabled:pointer-events-none'],
  {
    variants: {
      variant: {
        underline: [
          'px-3 py-2 text-[13px] text-zinc-500 dark:text-zinc-400',
          'border-b-2 border-transparent -mb-px',
          'hover:text-zinc-800 dark:hover:text-zinc-200',
          'data-[active=true]:text-[#00236f] data-[active=true]:border-[#00236f]',
          'dark:data-[active=true]:text-blue-400 dark:data-[active=true]:border-blue-400',
        ],
        pills: [
          'px-3 py-1.5 text-[12px] rounded-[4px]',
          'text-zinc-600 dark:text-zinc-400',
          'hover:bg-white/70 dark:hover:bg-zinc-700/70 hover:text-zinc-900 dark:hover:text-zinc-100',
          'data-[active=true]:bg-white dark:data-[active=true]:bg-zinc-700',
          'data-[active=true]:text-zinc-900 dark:data-[active=true]:text-zinc-100',
          'data-[active=true]:shadow-[0_1px_2px_0_rgb(0_0_0/0.06)]',
        ],
      },
    },
  },
);

export interface TabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}

function Tab({ value, className, children, disabled, ...props }: TabProps) {
  const { value: active, onChange, variant, baseId } = useTabsContext();
  const isActive = active === value;

  return (
    <button
      role="tab"
      type="button"
      id={`${baseId}-tab-${value}`}
      aria-controls={`${baseId}-panel-${value}`}
      aria-selected={isActive}
      tabIndex={isActive ? 0 : -1}
      disabled={disabled}
      data-active={isActive}
      onClick={() => onChange(value)}
      className={cn(tabVariants({ variant }), className)}
      {...props}
    >
      {children}
    </button>
  );
}

/* ── Tabs.Panel ────────────────────────────────────────────────────────── */

export interface TabsPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
}

function TabsPanel({ value, className, children, ...props }: TabsPanelProps) {
  const { value: active, baseId } = useTabsContext();
  const isActive = active === value;

  return (
    <div
      role="tabpanel"
      id={`${baseId}-panel-${value}`}
      aria-labelledby={`${baseId}-tab-${value}`}
      hidden={!isActive}
      tabIndex={0}
      className={cn('focus:outline-none', className)}
      {...props}
    >
      {isActive && children}
    </div>
  );
}

/* ── Attach sub-components ─────────────────────────────────────────────── */

Tabs.displayName = 'Tabs';
TabsList.displayName  = 'Tabs.List';
Tab.displayName       = 'Tabs.Tab';
TabsPanel.displayName = 'Tabs.Panel';

const TabsWithSlots = Object.assign(Tabs, {
  List:  TabsList,
  Tab:   Tab,
  Panel: TabsPanel,
});

export { TabsWithSlots as Tabs };
