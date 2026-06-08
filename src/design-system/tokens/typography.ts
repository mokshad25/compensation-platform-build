/**
 * Typography scale tokens.
 * Rule: font-data-* (IBM Plex Mono) for ALL numeric/compensation values.
 *       font-label-caps for column headers and section labels.
 *       font-body-* for prose and UI text.
 */
export const typeScale = {
  'data-lg':    { family: 'IBM Plex Mono', size: '13px',   lineHeight: '16px', weight: 500 },
  'data-md':    { family: 'IBM Plex Mono', size: '12.5px', lineHeight: '16px', weight: 400 },
  'data-sm':    { family: 'IBM Plex Mono', size: '11px',   lineHeight: '14px', weight: 400 },
  'headline-sm':{ family: 'Hanken Grotesk', size: '18px',  lineHeight: '24px', weight: 600 },
  'body-md':    { family: 'Hanken Grotesk', size: '13px',  lineHeight: '20px', weight: 400 },
  'body-sm':    { family: 'Hanken Grotesk', size: '12.5px',lineHeight: '18px', weight: 500 },
  'label-caps': { family: 'Hanken Grotesk', size: '10px',  lineHeight: '16px', weight: 600, letterSpacing: '0.08em' },
} as const;

export type TypeToken = keyof typeof typeScale;
