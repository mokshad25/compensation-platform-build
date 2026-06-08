'use client';

/**
 * Button — Primary interactive primitive.
 *
 * @example
 * <Button variant="primary" size="md">Save Changes</Button>
 * <Button variant="danger" size="sm" loading>Deleting…</Button>
 * <Button variant="ghost" iconLeft={<Plus size={14} />}>Add Row</Button>
 * <Button variant="secondary" iconOnly aria-label="Settings"><Settings size={14} /></Button>
 *
 * @storybook
 * - All 4 variants × 3 sizes
 * - loading state per variant
 * - icon-only (square) variant
 * - disabled state
 */

import { forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';

import { cn } from '@/utils/cn';

const buttonVariants = cva(
  [
    'relative inline-flex items-center justify-center gap-1.5 font-medium',
    'border border-transparent',
    'transition-all duration-[150ms] ease-[cubic-bezier(0.2,0,0,1)]',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    'disabled:pointer-events-none disabled:opacity-40 disabled:select-none',
    'select-none whitespace-nowrap cursor-pointer',
  ],
  {
    variants: {
      variant: {
        primary: [
          'bg-[#00236f] text-white border-[#00236f]',
          'hover:bg-[#1c1dd8] hover:border-[#1c1dd8]',
          'active:bg-[#000f3d]',
          'focus-visible:ring-[#00236f]',
          'shadow-[0_1px_2px_0_rgb(0_0_0/0.08)]',
        ],
        secondary: [
          'bg-white text-zinc-800 border-zinc-200',
          'hover:bg-zinc-50 hover:border-zinc-300 hover:text-zinc-900',
          'active:bg-zinc-100',
          'focus-visible:ring-zinc-400',
          'shadow-[0_1px_2px_0_rgb(0_0_0/0.04)]',
          'dark:bg-zinc-800 dark:text-zinc-100 dark:border-zinc-700',
          'dark:hover:bg-zinc-700 dark:hover:border-zinc-600',
        ],
        ghost: [
          'bg-transparent text-zinc-600 border-transparent',
          'hover:bg-zinc-100 hover:text-zinc-900',
          'active:bg-zinc-200',
          'focus-visible:ring-zinc-400',
          'dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100',
        ],
        danger: [
          'bg-red-600 text-white border-red-600',
          'hover:bg-red-700 hover:border-red-700',
          'active:bg-red-800',
          'focus-visible:ring-red-500',
          'shadow-[0_1px_2px_0_rgb(0_0_0/0.08)]',
        ],
      },
      size: {
        sm: 'h-7 px-2.5 text-xs  rounded-[4px]',
        md: 'h-8 px-3.5 text-sm rounded-[4px]',
        lg: 'h-9 px-4   text-sm rounded-[5px]',
      },
      iconOnly: {
        true:  '',
        false: '',
      },
    },
    compoundVariants: [
      { iconOnly: true, size: 'sm', class: 'w-7 px-0' },
      { iconOnly: true, size: 'md', class: 'w-8 px-0' },
      { iconOnly: true, size: 'lg', class: 'w-9 px-0' },
    ],
    defaultVariants: { variant: 'primary', size: 'md', iconOnly: false },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  iconOnly?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, iconOnly, loading = false, disabled = false,
     iconLeft, iconRight, children, ...props }, ref) => {
    const isDisabled = disabled || loading;
    const spinnerSize = size === 'sm' ? 12 : 14;

    return (
      <button
        ref={ref}
        type="button"
        disabled={isDisabled}
        aria-busy={loading || undefined}
        aria-disabled={isDisabled || undefined}
        className={cn(buttonVariants({ variant, size, iconOnly }), className)}
        {...props}
      >
        {loading
          ? <Loader2 className="animate-spin shrink-0" size={spinnerSize} aria-hidden="true" />
          : iconLeft && <span className="shrink-0 inline-flex" aria-hidden="true">{iconLeft}</span>
        }

        {children && (
          <span className={loading ? 'opacity-60' : undefined}>{children}</span>
        )}

        {!loading && iconRight && (
          <span className="shrink-0 inline-flex" aria-hidden="true">{iconRight}</span>
        )}
      </button>
    );
  },
);

Button.displayName = 'Button';

export { Button, buttonVariants };
