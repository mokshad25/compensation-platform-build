'use client';

/**
 * Badge — Status and categorisation labels.
 *
 * @example
 * <Badge variant="success">Verified</Badge>
 * <Badge variant="warning" dot>Pending Review</Badge>
 * <Badge variant="brand" size="sm">BIG TECH / FAANG</Badge>
 *
 * @storybook
 * - All 8 variants × sm + md
 * - dot indicator on/off
 * - pill vs sharp
 */

import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const badgeVariants = cva(
  ['inline-flex items-center gap-1 font-medium border leading-none',
   'transition-colors duration-[150ms]'],
  {
    variants: {
      variant: {
        neutral: 'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700',
        brand:   'bg-[#eff2ff] text-[#00236f] border-[#dce4ff] dark:bg-[#0f1729] dark:text-[#86a0ff] dark:border-[#1c2545]',
        primary: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900',
        success: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900',
        warning: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900',
        danger:  'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900',
        info:    'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/30 dark:text-sky-400 dark:border-sky-900',
        ghost:   'bg-transparent text-zinc-600 border-transparent dark:text-zinc-400',
      },
      size: {
        sm: 'px-1.5 py-0.5 text-[10px] rounded-[2px]',
        md: 'px-2   py-0.5 text-[11px] rounded-[2px]',
      },
      pill: {
        true:  'rounded-full',
        false: '',
      },
    },
    defaultVariants: { variant: 'neutral', size: 'md', pill: false },
  },
);

const dotColour: Record<string, string> = {
  neutral: 'bg-zinc-400', brand: 'bg-[#00236f]', primary: 'bg-blue-500',
  success: 'bg-emerald-500', warning: 'bg-amber-500', danger: 'bg-red-500',
  info: 'bg-sky-500', ghost: 'bg-zinc-400',
};

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
  icon?: React.ReactNode;
}

function Badge({ className, variant = 'neutral', size, pill, dot, icon, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, size, pill }), className)} {...props}>
      {dot && (
        <span
          className={cn('inline-block rounded-full shrink-0',
            size === 'sm' ? 'w-1 h-1' : 'w-1.5 h-1.5',
            dotColour[variant ?? 'neutral'])}
          aria-hidden="true"
        />
      )}
      {icon && <span className="shrink-0 inline-flex" aria-hidden="true">{icon}</span>}
      {children}
    </span>
  );
}

Badge.displayName = 'Badge';

export { Badge, badgeVariants };
