'use client';

import { useEffect, useRef, useState } from 'react';

interface LiveRegionProps {
  message: string;
  politeness?: 'polite' | 'assertive';
}

/**
 * Visually hidden element that announces dynamic content changes to screen readers.
 * Clears and re-sets the message to force re-announcement of identical strings.
 */
export function LiveRegion({ message, politeness = 'polite' }: LiveRegionProps) {
  const [announced, setAnnounced] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!message) return;
    // Clear first so identical messages re-announce
    setAnnounced('');
    timerRef.current = setTimeout(() => setAnnounced(message), 50);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [message]);

  return (
    <div
      role="status"
      aria-live={politeness}
      aria-atomic="true"
      className="sr-only"
    >
      {announced}
    </div>
  );
}
