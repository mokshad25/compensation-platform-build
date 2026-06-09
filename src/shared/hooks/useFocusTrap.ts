'use client';

import { useEffect, useRef } from 'react';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/**
 * Traps focus within `containerRef` while `active` is true.
 * Returns focus to `returnRef` (or the previously focused element) on deactivation.
 */
export function useFocusTrap(active: boolean, returnRef?: React.RefObject<HTMLElement | null>) {
  const containerRef = useRef<HTMLElement | null>(null);
  const previousFocus = useRef<Element | null>(null);

  useEffect(() => {
    if (!active) {
      // Return focus when trap deactivates
      const target = returnRef?.current ?? previousFocus.current;
      if (target instanceof HTMLElement) target.focus();
      return;
    }

    previousFocus.current = document.activeElement;

    // Move focus into container on next tick (after render)
    const raf = requestAnimationFrame(() => {
      const container = containerRef.current;
      if (!container) return;
      const first = container.querySelectorAll<HTMLElement>(FOCUSABLE)[0];
      first?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const container = containerRef.current;
      if (!container) return;

      const focusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => !el.closest('[aria-hidden="true"]'),
      );
      if (focusable.length === 0) return;

      const first = focusable[0]!;
      const last  = focusable[focusable.length - 1]!;

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [active, returnRef]);

  return containerRef;
}
