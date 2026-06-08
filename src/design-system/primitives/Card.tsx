'use client';

/**
 * Card — Container surface with optional header / body / footer slots.
 * Uses a compound component pattern: Card, Card.Header, Card.Body, Card.Footer.
 *
 * @example
 * <Card variant="elevated">
 *   <Card.Header title="Median TC" action={<Button size="sm">Export</Button>} />
 *   <Card.Body>…</Card.Body>
 *   <Card.Footer>12,482 verified reports</Card.Footer>
 * </Card>
 *
 * @storybook
 * - 3 variants
 * - With all three slots
 * - Without header
 * - Hover state (hoverable prop)
 */

import { forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

/* ── Card root variants ────────────────────────────────────────────────── */

const cardVariants = cva(
  ['overflow-hidden transition-all duration-[150ms]', 'bg-white dark:bg-zinc-900'],
  {
    variants: {
      /**
       * @prop variant
       * default  — thin border, no shadow; tables, data grids
       * elevated — soft shadow; bento KPI cards, panels
       * bordered — stronger border, no shadow; comparison columns
       */
      variant: {
        default:  'border border-zinc-200 rounded-[6px] dark:border-zinc-800',
        elevated: 'border border-zinc-150 rounded-[6px] shadow-[0_1px_3px_0_rgb(0_0_0/0.06),0_1px_2px_-1px_rgb(0_0_0/0.04)] dark:border-zinc-800',
        bordered: 'border-2 border-zinc-200 rounded-[6px] dark:border-zinc-700',
      },
      /** @prop hoverable — lift on hover; use for clickable cards */
      hoverable: {
        true:  'cursor-pointer hover:shadow-[0_4px_8px_-2px_rgb(0_0_0/0.08),0_2px_4px_-2px_rgb(0_0_0/0.04)] hover:-translate-y-px',
        false: '',
      },
    },
    defaultVariants: { variant: 'default', hoverable: false },
  },
);

/* ── Props ─────────────────────────────────────────────────────────────── */

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {}

/* ── Card.Header ───────────────────────────────────────────────────────── */

interface CardHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Pre-styled heading text */
  heading?: React.ReactNode;
  /** Pre-styled subheading text */
  subheading?: React.ReactNode;
  /** Right-side slot: buttons, toggles, badges */
  action?: React.ReactNode;
  /** Suppress the default bottom border */
  noBorder?: boolean;
}

function CardHeader({ className, heading, subheading, action, noBorder, children, ...props }: CardHeaderProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 px-4 py-3',
        !noBorder && 'border-b border-zinc-100 dark:border-zinc-800',
        className,
      )}
      {...props}
    >
      <div className="min-w-0">
        {heading && (
          <p className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100 truncate">{heading}</p>
        )}
        {subheading && (
          <p className="text-[12px] text-zinc-500 dark:text-zinc-400 mt-0.5">{subheading}</p>
        )}
        {children}
      </div>
      {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
    </div>
  );
}

/* ── Card.Body ─────────────────────────────────────────────────────────── */

interface CardBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Remove default padding; use when nesting a Table or full-bleed content */
  noPadding?: boolean;
}

function CardBody({ className, noPadding, children, ...props }: CardBodyProps) {
  return (
    <div className={cn(!noPadding && 'p-4', className)} {...props}>
      {children}
    </div>
  );
}

/* ── Card.Footer ───────────────────────────────────────────────────────── */

function CardFooter({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'px-4 py-3 border-t border-zinc-100 dark:border-zinc-800',
        'bg-zinc-50/50 dark:bg-zinc-900/50',
        'text-[12px] text-zinc-500 dark:text-zinc-400',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/* ── Root component ────────────────────────────────────────────────────── */

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant, hoverable, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(cardVariants({ variant, hoverable }), className)}
      {...props}
    >
      {children}
    </div>
  ),
);

Card.displayName = 'Card';

// Attach sub-components
const CardWithSlots = Object.assign(Card, {
  Header: CardHeader,
  Body:   CardBody,
  Footer: CardFooter,
});

export { CardWithSlots as Card, cardVariants };
export type { CardHeaderProps, CardBodyProps };
