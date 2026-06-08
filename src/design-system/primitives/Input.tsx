'use client';

/**
 * Input — Text input with label, validation, and affix slots.
 *
 * @example
 * <Input label="Base Salary" prefix="₹" placeholder="0" />
 * <Input label="Email" variant="error" errorMessage="Invalid format" />
 * <Input label="Company" variant="success" helperText="Matched 3 entries" />
 *
 * @storybook
 * - 3 variants × sm/md/lg
 * - prefix icon vs prefix text
 * - suffix icon vs suffix button
 * - label + required indicator
 * - helperText vs errorMessage
 * - disabled state
 */

import { forwardRef, useId } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const wrapperVariants = cva(
  ['relative flex items-center w-full border bg-white rounded-[5px]',
   'transition-shadow transition-colors duration-[150ms]',
   'has-[:focus]:ring-2 has-[:focus]:ring-offset-0 has-[:focus]:outline-none',
   'dark:bg-zinc-900'],
  {
    variants: {
      variant: {
        default: [
          'border-zinc-200 hover:border-zinc-300',
          'has-[:focus]:border-[#00236f] has-[:focus]:ring-[#00236f]/20',
          'dark:border-zinc-700 dark:hover:border-zinc-600',
        ],
        error: [
          'border-red-400',
          'has-[:focus]:border-red-500 has-[:focus]:ring-red-500/20',
        ],
        success: [
          'border-emerald-400',
          'has-[:focus]:border-emerald-500 has-[:focus]:ring-emerald-500/20',
        ],
      },
      isDisabled: {
        true:  'opacity-50 pointer-events-none bg-zinc-50 dark:bg-zinc-800/50',
        false: '',
      },
    },
    defaultVariants: { variant: 'default', isDisabled: false },
  },
);

const sizeMap = {
  sm: { h: 'h-7', text: 'text-xs', px: 'px-2.5' },
  md: { h: 'h-8', text: 'text-sm', px: 'px-3'   },
  lg: { h: 'h-9', text: 'text-sm', px: 'px-3.5' },
} as const;

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'>,
    VariantProps<typeof wrapperVariants> {
  label?: string;
  required?: boolean;
  helperText?: string;
  errorMessage?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  inputSize?: 'sm' | 'md' | 'lg';
  wrapperClassName?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, wrapperClassName, variant: variantProp, label, required, helperText,
     errorMessage, prefix, suffix, inputSize = 'md', disabled, id: idProp, ...props }, ref) => {
    const autoId  = useId();
    const id      = idProp ?? autoId;
    const errorId = `${id}-error`;
    const helpId  = `${id}-helper`;
    const variant = errorMessage ? 'error' : variantProp;
    const { h, text, px } = sizeMap[inputSize];

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={id} className="text-[13px] font-medium leading-none text-zinc-700 dark:text-zinc-300">
            {label}
            {required && <><span className="ml-0.5 text-red-500" aria-hidden="true">*</span><span className="sr-only">(required)</span></>}
          </label>
        )}

        <div className={cn(wrapperVariants({ variant, isDisabled: disabled }), wrapperClassName)}>
          {prefix && (
            <span className="flex items-center pl-3 shrink-0 text-zinc-400 dark:text-zinc-500" aria-hidden="true">
              {typeof prefix === 'string'
                ? <span className={cn('font-mono select-none', text)}>{prefix}</span>
                : prefix}
            </span>
          )}

          <input
            ref={ref}
            id={id}
            disabled={disabled}
            required={required}
            aria-required={required}
            aria-invalid={!!errorMessage}
            aria-describedby={errorMessage ? errorId : helperText ? helpId : undefined}
            className={cn(
              'flex-1 min-w-0 bg-transparent outline-none', h, text, px,
              'text-zinc-900 placeholder:text-zinc-400',
              'dark:text-zinc-100 dark:placeholder:text-zinc-600',
              'disabled:cursor-not-allowed',
              prefix && 'pl-2',
              suffix && 'pr-2',
              className,
            )}
            {...props}
          />

          {suffix && (
            <span className="flex items-center pr-3 shrink-0 text-zinc-400 dark:text-zinc-500">
              {suffix}
            </span>
          )}
        </div>

        {errorMessage
          ? <p id={errorId} role="alert" className="text-[12px] leading-tight text-red-600 dark:text-red-400">{errorMessage}</p>
          : helperText
          ? <p id={helpId} className="text-[12px] leading-tight text-zinc-500">{helperText}</p>
          : null}
      </div>
    );
  },
);

Input.displayName = 'Input';

export { Input, wrapperVariants as inputWrapperVariants };
