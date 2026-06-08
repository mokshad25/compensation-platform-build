/**
 * Color tokens — mirrors globals.css @theme declarations.
 * Use these for programmatic access (e.g., chart libraries, canvas rendering).
 * For Tailwind utilities, reference var(--color-*) directly in CSS.
 */
export const colors = {
  primary:                  '#00236f',
  'primary-container':      '#1e3a8a',
  'primary-fixed':          '#dce1ff',
  'on-primary':             '#ffffff',
  secondary:                '#005eb5',
  'secondary-container':    '#62a1fe',
  background:               '#f3faff',
  'bg-primary':             '#ffffff',
  'bg-secondary':           '#f7f9fb',
  'accent-bg':              '#ebf5ff',
  'text-heading':           '#071230',
  'text-body':              '#1e293b',
  'text-muted':             '#64748b',
  'border-subtle':          '#e2e8f0',
  'border-strong':          '#cbd5e0',
  'success-green':          '#166534',
  error:                    '#ba1a1a',
} as const;

export type ColorToken = keyof typeof colors;
