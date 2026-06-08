// ── Primitives barrel export ────────────────────────────────────────────────
// Import directly from specific files for tree-shaking;
// this barrel is for convenience in feature components.

export { Button, buttonVariants }         from './Button';
export type { ButtonProps }               from './Button';

export { Badge, badgeVariants }           from './Badge';
export type { BadgeProps }               from './Badge';

export { Input, inputWrapperVariants }    from './Input';
export type { InputProps }               from './Input';

export { Card, cardVariants }             from './Card';
export type { CardProps, CardHeaderProps, CardBodyProps } from './Card';

export { Modal, modalPanelVariants }      from './Modal';
export type { ModalProps }               from './Modal';

export { Table }                          from './Table';
export type { TableProps, Column }       from './Table';

export { Tabs }                           from './Tabs';
export type { TabsProps, TabProps, TabsPanelProps } from './Tabs';

export { Tooltip }                        from './Tooltip';
export type { TooltipProps }             from './Tooltip';

// Stubs still to be implemented
export {}; // Checkbox, Select, Separator, Icon, ProgressBar — see individual files
