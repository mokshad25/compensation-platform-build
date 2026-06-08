'use client';

/**
 * Modal — Dialog with portal rendering, focus trap, and escape key handling.
 *
 * @example
 * <Modal open={open} onClose={() => setOpen(false)} title="Add Salary">
 *   <Modal.Body>…form content…</Modal.Body>
 *   <Modal.Footer>
 *     <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
 *     <Button>Submit</Button>
 *   </Modal.Footer>
 * </Modal>
 *
 * @storybook
 * - All 5 sizes
 * - With header / without header
 * - With footer / without footer
 * - Scroll behaviour (body scroll vs overlay scroll)
 */

import { forwardRef, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/utils/cn';

/* ── Panel variants ────────────────────────────────────────────────────── */

const panelVariants = cva(
  [
    'relative flex flex-col bg-white dark:bg-zinc-900',
    'border border-zinc-200 dark:border-zinc-800',
    'shadow-[0_20px_25px_-5px_rgb(0_0_0/0.08),0_8px_10px_-6px_rgb(0_0_0/0.04)]',
    'rounded-[8px] w-full',
    'max-h-[calc(100vh-64px)] overflow-y-auto',
    'outline-none',
  ],
  {
    variants: {
      size: {
        sm:   'max-w-sm',
        md:   'max-w-lg',
        lg:   'max-w-2xl',
        xl:   'max-w-4xl',
        full: 'max-w-[calc(100vw-48px)] min-h-[calc(100vh-64px)]',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

/* ── Focus trap helper ─────────────────────────────────────────────────── */

const FOCUSABLE = [
  'a[href]', 'button:not([disabled])', 'textarea:not([disabled])',
  'input:not([disabled])', 'select:not([disabled])', '[tabindex]:not([tabindex="-1"])',
].join(',');

function trapFocus(el: HTMLElement, e: KeyboardEvent) {
  const nodes = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE));
  if (!nodes.length) return;
  const first = nodes[0]!;
  const last  = nodes[nodes.length - 1]!;

  if (e.shiftKey) {
    if (document.activeElement === first) { e.preventDefault(); last.focus(); }
  } else {
    if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
  }
}

/* ── Props ─────────────────────────────────────────────────────────────── */

export interface ModalProps extends VariantProps<typeof panelVariants> {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: string;
  /** Hide the default close (×) button in the header */
  hideCloseButton?: boolean;
  children?: React.ReactNode;
  className?: string;
  /** aria-labelledby id — auto-set if title is provided */
  'aria-labelledby'?: string;
}

/* ── Modal.Body ────────────────────────────────────────────────────────── */

function ModalBody({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex-1 px-6 py-5 overflow-y-auto', className)} {...props}>
      {children}
    </div>
  );
}

/* ── Modal.Footer ──────────────────────────────────────────────────────── */

function ModalFooter({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex items-center justify-end gap-2 px-6 py-4',
        'border-t border-zinc-100 dark:border-zinc-800',
        'bg-zinc-50/50 dark:bg-zinc-900/50',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/* ── Root component ────────────────────────────────────────────────────── */

const Modal = forwardRef<HTMLDivElement, ModalProps>(
  (
    { open, onClose, title, description, hideCloseButton, size, className, children, ...props },
    forwardedRef,
  ) => {
    const panelRef = useRef<HTMLDivElement>(null);
    const titleId  = 'modal-title';
    const descId   = 'modal-desc';

    // Escape key + focus trap
    const onKeyDown = useCallback(
      (e: KeyboardEvent) => {
        if (e.key === 'Escape') { onClose(); return; }
        if (e.key === 'Tab' && panelRef.current) trapFocus(panelRef.current, e);
      },
      [onClose],
    );

    useEffect(() => {
      if (!open) return;

      // Lock body scroll
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      // Focus first focusable element
      requestAnimationFrame(() => {
        const first = panelRef.current?.querySelector<HTMLElement>(FOCUSABLE);
        first?.focus();
      });

      document.addEventListener('keydown', onKeyDown);
      return () => {
        document.body.style.overflow = prev;
        document.removeEventListener('keydown', onKeyDown);
      };
    }, [open, onKeyDown]);

    if (!open) return null;

    return createPortal(
      <div
        className="fixed inset-0 z-[400] flex items-center justify-center p-6"
        aria-modal="true"
        role="dialog"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descId : undefined}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
          aria-hidden="true"
          onClick={onClose}
        />

        {/* Panel */}
        <div
          ref={(node) => {
            panelRef.current = node;
            if (typeof forwardedRef === 'function') forwardedRef(node);
            else if (forwardedRef) forwardedRef.current = node;
          }}
          tabIndex={-1}
          className={cn(panelVariants({ size }), className)}
          {...props}
        >
          {/* Header */}
          {(title || !hideCloseButton) && (
            <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-zinc-100 dark:border-zinc-800 shrink-0">
              <div>
                {title && (
                  <h2 id={titleId} className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-100">
                    {title}
                  </h2>
                )}
                {description && (
                  <p id={descId} className="mt-1 text-[13px] text-zinc-500 dark:text-zinc-400">
                    {description}
                  </p>
                )}
              </div>
              {!hideCloseButton && (
                <button
                  onClick={onClose}
                  aria-label="Close dialog"
                  className={cn(
                    'shrink-0 -mt-0.5 -mr-1.5 p-1.5 rounded-[4px]',
                    'text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100',
                    'dark:text-zinc-500 dark:hover:text-zinc-300 dark:hover:bg-zinc-800',
                    'transition-colors duration-[100ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400',
                  )}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {children}
        </div>
      </div>,
      document.body,
    );
  },
);

Modal.displayName = 'Modal';

const ModalWithSlots = Object.assign(Modal, {
  Body:   ModalBody,
  Footer: ModalFooter,
});

export { ModalWithSlots as Modal, panelVariants as modalPanelVariants };
