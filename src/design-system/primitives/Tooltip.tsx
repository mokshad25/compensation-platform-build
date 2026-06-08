'use client';

/**
 * Tooltip — Floating label with smart positioning logic.
 *
 * Positioning: calculates available space on each side via getBoundingClientRect
 * and flips placement when the tooltip would overflow the viewport.
 * Rendered into a portal so it clears stacking contexts (tables, cards).
 *
 * @example
 * <Tooltip content="Median total compensation">
 *   <span>$284,500</span>
 * </Tooltip>
 *
 * <Tooltip content="L5 = Senior Engineer" placement="right" delay={0}>
 *   <Badge>L5</Badge>
 * </Tooltip>
 *
 * @storybook
 * - 4 placements + auto-flip demo
 * - delay=0 vs delay=600
 * - max-width long content
 * - Inside a table cell (portal ensures correct z-index)
 */

import {
  useState, useRef, useEffect, useLayoutEffect, useCallback,
  type ReactNode, type CSSProperties,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/utils/cn';

/* ── Types ─────────────────────────────────────────────────────────────── */

type Placement = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  /** Tooltip label — string or JSX */
  content: ReactNode;
  children: ReactNode;
  /** Preferred placement — auto-flips if viewport overflow detected */
  placement?: Placement;
  /** Delay before show in ms */
  delay?: number;
  /** Max width in px */
  maxWidth?: number;
  /** Additional className on the tooltip bubble */
  className?: string;
  /** Disable tooltip */
  disabled?: boolean;
}

/* ── Constants ─────────────────────────────────────────────────────────── */

const GAP = 6; // px between anchor and tooltip

/* ── Position calculator ───────────────────────────────────────────────── */

function calcPosition(
  anchor: DOMRect,
  tooltip: DOMRect,
  preferred: Placement,
): { placement: Placement; style: CSSProperties } {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const space = {
    top:    anchor.top,
    bottom: vh - anchor.bottom,
    left:   anchor.left,
    right:  vw - anchor.right,
  };

  // Try preferred; fall back to the side with most space
  const fits: Record<Placement, boolean> = {
    top:    space.top    >= tooltip.height + GAP,
    bottom: space.bottom >= tooltip.height + GAP,
    left:   space.left   >= tooltip.width  + GAP,
    right:  space.right  >= tooltip.width  + GAP,
  };

  const placement = fits[preferred]
    ? preferred
    : (Object.entries(fits).find(([, ok]) => ok)?.[0] as Placement | undefined) ?? preferred;

  let top  = 0;
  let left = 0;

  switch (placement) {
    case 'top':
      top  = anchor.top  - tooltip.height - GAP + window.scrollY;
      left = anchor.left + (anchor.width  - tooltip.width) / 2 + window.scrollX;
      break;
    case 'bottom':
      top  = anchor.bottom + GAP + window.scrollY;
      left = anchor.left + (anchor.width  - tooltip.width) / 2 + window.scrollX;
      break;
    case 'left':
      top  = anchor.top  + (anchor.height - tooltip.height) / 2 + window.scrollY;
      left = anchor.left - tooltip.width - GAP + window.scrollX;
      break;
    case 'right':
      top  = anchor.top  + (anchor.height - tooltip.height) / 2 + window.scrollY;
      left = anchor.right + GAP + window.scrollX;
      break;
  }

  // Clamp to viewport (8px margin)
  const M = 8;
  left = Math.max(M, Math.min(left, vw - tooltip.width  - M + window.scrollX));
  top  = Math.max(M, Math.min(top,  vh - tooltip.height - M + window.scrollY));

  return { placement, style: { position: 'fixed' as const, top, left } };
}

/* ── Component ─────────────────────────────────────────────────────────── */

function Tooltip({
  content,
  children,
  placement: preferred = 'top',
  delay = 400,
  maxWidth = 280,
  className,
  disabled = false,
}: TooltipProps) {
  const [visible, setVisible]   = useState(false);
  const [style, setStyle]       = useState<CSSProperties>({ position: 'fixed', top: 0, left: 0 });
  const anchorRef   = useRef<HTMLSpanElement>(null);
  const tooltipRef  = useRef<HTMLDivElement>(null);
  const timerRef    = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = useCallback(() => {
    if (disabled) return;
    timerRef.current = setTimeout(() => setVisible(true), delay);
  }, [disabled, delay]);

  const hide = useCallback(() => {
    clearTimeout(timerRef.current);
    setVisible(false);
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  // Reposition whenever it becomes visible
  useLayoutEffect(() => {
    if (!visible || !anchorRef.current || !tooltipRef.current) return;

    const anchor  = anchorRef.current.getBoundingClientRect();
    const tooltip = tooltipRef.current.getBoundingClientRect();
    const { style: newStyle } = calcPosition(anchor, tooltip, preferred);
    setStyle(newStyle);
  }, [visible, preferred]);

  return (
    <>
      <span
        ref={anchorRef}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        className="inline-flex"
        aria-describedby={visible ? 'ct-tooltip' : undefined}
      >
        {children}
      </span>

      {visible && typeof document !== 'undefined' && createPortal(
        <div
          ref={tooltipRef}
          id="ct-tooltip"
          role="tooltip"
          style={{ ...style, maxWidth, zIndex: 600 }}
          className={cn(
            'pointer-events-none px-2.5 py-1.5',
            'text-[11px] font-medium leading-snug',
            'text-white bg-zinc-900 dark:bg-zinc-100 dark:text-zinc-900',
            'rounded-[4px] shadow-[0_4px_6px_-1px_rgb(0_0_0/0.15)]',
            'animate-in fade-in-0 zoom-in-95 duration-[100ms]',
            className,
          )}
        >
          {content}
        </div>,
        document.body,
      )}
    </>
  );
}

Tooltip.displayName = 'Tooltip';

export { Tooltip };
