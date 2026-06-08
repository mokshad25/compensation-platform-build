/** Spacing tokens — mirrors globals.css @theme --spacing-* declarations. */
export const spacing = {
  gutter:           '12px',
  'cell-padding-h': '12px',
  'cell-padding-v': '9px',
  'nav-height':     '52px',
  'toolbar-height': '48px',
  'sidebar-width':  '192px',
} as const;

export type SpacingToken = keyof typeof spacing;
