/** Format a decimal delta as a signed percentage string. e.g. 0.042 → "+4.2%" */
export function formatDelta(delta: number, decimals = 1): string {
  const pct = (delta * 100).toFixed(decimals);
  return delta >= 0 ? `+${pct}%` : `${pct}%`;
}

/** Returns 'positive' | 'negative' | 'neutral' for colour coding */
export function deltaPolarity(delta: number): 'positive' | 'negative' | 'neutral' {
  if (delta > 0.001) return 'positive';
  if (delta < -0.001) return 'negative';
  return 'neutral';
}
