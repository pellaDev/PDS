import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';
import { usePdsConfig } from '../../config';
import { Icon } from './icon';
import './field.css';
import './input.css';

const inputVariants = cva('pds-field font-light', {
  variants: {
    size: { sm: '[--field-h:var(--dim-lll)]', lg: '[--field-h:var(--dim-l)]' },
    tone: { fill: 'pds-field--fill', outline: 'pds-field--outline' },
  },
  defaultVariants: { size: 'sm' },
});

export interface InputProps
  extends Omit<React.ComponentPropsWithoutRef<'input'>, 'size'>,
    VariantProps<typeof inputVariants> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, size, tone, ...props }, ref) => {
    const { fieldStyle } = usePdsConfig();
    return (
      <input
        type={type}
        ref={ref}
        {...props}
        className={cn(inputVariants({ size, tone: tone ?? fieldStyle }), className)}
      />
    );
  },
);
Input.displayName = 'Input';

function spinStep(button: HTMLElement, dir: 1 | -1) {
  const found = button.parentElement?.querySelector('input[type="number"]');
  if (!(found instanceof HTMLInputElement)) return;
  const input = found;
  const step = Math.abs(Number(input.getAttribute('step') ?? '1')) || 1;
  const min = input.getAttribute('min');
  const max = input.getAttribute('max');
  const current = Number(input.value || input.getAttribute('value') || '0');
  let next = current + dir * step;
  if (min !== null && next < Number(min)) next = Number(min);
  if (max !== null && next > Number(max)) next = Number(max);
  if (next === current) return;
  input.value = String(next);
}

const spinSizeVariants = cva('', {
  variants: {
    size: { sm: '[--field-h:var(--dim-lll)]', lg: '[--field-h:var(--dim-l)]' },
  },
  defaultVariants: { size: 'sm' },
});

export interface InputSpinProps
  extends Omit<React.ComponentPropsWithoutRef<'div'>, 'size'>,
    VariantProps<typeof inputVariants> {
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
}

const InputSpin = React.forwardRef<HTMLDivElement, InputSpinProps>(
  ({ className, size, tone, defaultValue, min, max, step = 1, placeholder, ...props }, ref) => {
    const { fieldStyle } = usePdsConfig();
    const spinAttrs: Record<string, string | undefined> = {
      defaultValue: defaultValue !== undefined ? String(defaultValue) : undefined,
      min: min !== undefined ? String(min) : undefined,
      max: max !== undefined ? String(max) : undefined,
      step: String(step),
      placeholder,
    };
    return (
      <div
        ref={ref}
        {...props}
        className={cn(
          'pds-input-spin relative inline-flex items-center w-48',
          spinSizeVariants({ size }),
        )}
      >
        <input
          type="number"
          {...spinAttrs}
          className={cn(
            inputVariants({ size, tone: tone ?? fieldStyle }),
            'appearance-none h-full min-w-0 flex-1',
          )}
        />
        <button
          type="button"
          aria-label="Raise value"
          onClick={(event) => spinStep(event.currentTarget as HTMLElement, 1)}
          className="absolute right-0 top-0 h-1/2 w-[var(--dim-ll)] grid place-center cursor-pointer hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <Icon name="chevron-up" size="mini" />
        </button>
        <button
          type="button"
          aria-label="Lower value"
          onClick={(event) => spinStep(event.currentTarget as HTMLElement, -1)}
          className="absolute right-0 bottom-0 h-1/2 w-[var(--dim-ll)] grid place-center cursor-pointer hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <Icon name="chevron-down" size="mini" />
        </button>
      </div>
    );
  },
);
InputSpin.displayName = 'InputSpin';

export { Input, InputSpin };
