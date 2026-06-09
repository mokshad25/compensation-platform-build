/** Accessible chart color palette. Never rely on color alone — pair with dash patterns, shapes, or labels. */

export const CHART_COLORS = {
  base:  '#3347f5', // brand-500
  bonus: '#f59e0b', // warning-500
  stock: '#10b981', // success-500

  // Region fills
  india:        '#3347f5',
  us:           '#059669',
  europe:       '#d97706',
  remote_india: '#71717a',

  // Per-company line colors (8 distinct)
  company: [
    '#3347f5', // brand
    '#10b981', // emerald
    '#f59e0b', // amber
    '#ef4444', // red
    '#8b5cf6', // violet
    '#06b6d4', // cyan
    '#ec4899', // pink
    '#84cc16', // lime
  ] as const,

  // Paired dash patterns for accessibility — one per company color above
  companyDash: [
    '0',          // solid
    '5 3',        // dashed
    '2 2',        // dotted
    '7 2 2 2',    // dash-dot
    '9 3',        // long dash
    '3 3 1 3',    // dash-dot-dot
    '10 2',       // very long dash
    '2 4',        // spaced dots
  ] as const,
} as const;

export const GEO_COLOR: Record<string, string> = {
  india:        CHART_COLORS.india,
  us:           CHART_COLORS.us,
  europe:       CHART_COLORS.europe,
  remote_india: CHART_COLORS.remote_india,
};

export const GEO_LABEL: Record<string, string> = {
  india:        'India',
  us:           'North America',
  europe:       'Europe',
  remote_india: 'Remote (India)',
};
