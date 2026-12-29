import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';
import { usePdsConfig } from '../../config';
import './field.css';
import './scrollbar.css';
import { growToContent } from './field';
import { Button } from './button';
import { Icon } from './icon';
import './textarea.css';

const textareaVariants = cva('pds-field pds-scrollbar font-light', {
  variants: {
    size: { sm: '[--field-h:var(--dim-lll)]', lg: '[--field-h:var(--dim-l)]' },
    tone: { fill: 'pds-field--fill', outline: 'pds-field--outline' },
  },
  defaultVariants: { size: 'sm' },
});

export interface TextareaCodeProps
  extends Omit<React.ComponentPropsWithoutRef<'div'>, 'size'>,
    VariantProps<typeof textareaVariants> {
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  rows?: number;

  editable?: boolean;

  autoGrow?: boolean;
}

export interface TextareaProps
  extends React.ComponentPropsWithoutRef<'textarea'>,
    VariantProps<typeof textareaVariants> {
  autoGrow?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    { className, size, tone, autoGrow = true, onInput, value, defaultValue, rows, ...props },
    ref,
  ) => {
    const { fieldStyle } = usePdsConfig();
    const innerRef = React.useRef<HTMLTextAreaElement | null>(null);
    const setRef = (node: HTMLTextAreaElement | null) => {
      innerRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    };

    React.useEffect(() => {
      if (autoGrow && innerRef.current) growToContent(innerRef.current);
    }, [autoGrow, value, defaultValue, rows]);

    return (
      <textarea
        ref={setRef}
        data-auto-grow={autoGrow}
        {...props}
        value={value}
        defaultValue={defaultValue}
        rows={rows}
        onInput={(event) => {
          if (autoGrow) growToContent(event.currentTarget);
          onInput?.(event);
        }}
        className={cn(textareaVariants({ size, tone: tone ?? fieldStyle }), className)}
      />
    );
  },
);
Textarea.displayName = 'Textarea';

const textareaCodeSizeVariants = cva('', {
  variants: {
    size: { sm: '[--field-h:var(--dim-lll)]', lg: '[--field-h:var(--dim-l)]' },
  },
  defaultVariants: { size: 'sm' },
});

const TextareaCode = React.forwardRef<HTMLDivElement, TextareaCodeProps>(
  (
    {
      className,
      size,
      tone,
      autoGrow = true,
      editable = true,
      defaultValue,
      placeholder,
      disabled,
      rows,
      ...props
    },
    ref,
  ) => {
    const { fieldStyle } = usePdsConfig();
    const boxRef = React.useRef<HTMLDivElement | null>(null);
    React.useEffect(() => {
      const box = boxRef.current;
      if (!box) return;
      const ta = box.querySelector('textarea');
      const gutter = box.querySelector('[data-pds-code-gutter]');
      if (!ta || !(gutter instanceof HTMLElement)) return;
      if (!editable) ta.readOnly = true;
      const paint = () => {
        const cs = getComputedStyle(ta);
        gutter.textContent = Array.from(
          { length: Math.max(1, ta.value.split('\n').length) },
          (n, i) => String(i + 1),
        ).join('\n');
        gutter.style.lineHeight = cs.lineHeight;
        gutter.style.fontSize = cs.fontSize;
        const borderL = parseFloat(cs.borderLeftWidth) || 0;
        const borderT = parseFloat(cs.borderTopWidth) || 0;
        const padT = parseFloat(cs.paddingTop) || 0;
        const padB = parseFloat(cs.paddingBottom) || 0;
        const borderB = parseFloat(cs.borderBottomWidth) || 0;
        ta.style.backgroundPosition = `0 ${padT}px`;
        const gs = getComputedStyle(gutter);
        const gutterAir = parseFloat(gs.paddingLeft) || 0;
        const gutterLine = parseFloat(gs.borderRightWidth) || 0;
        gutter.textContent = '0000';
        const measurePad = 2 * gutterAir + gutterLine;
        const digitsW = (gutter.offsetWidth - measurePad) / 4;
        const colW = 4 * digitsW + measurePad;
        gutter.style.width = `${colW}px`;
        ta.style.paddingLeft = borderL + colW + gutterAir + padT + 'px';
        const lineHeight = parseFloat(cs.lineHeight) || 0;
        const boxH = ta.clientHeight;
        const fits =
          lineHeight > 0 ? Math.max(1, Math.floor((boxH - padT - padB) / lineHeight)) : 1;
        if (autoGrow) {
          ta.style.height = 'auto';
          ta.style.height = `${ta.scrollHeight + borderT + borderB}px`;
        } else if (lineHeight > 0) {
          ta.style.height = `${padT + padB + borderT + borderB + fits * lineHeight}px`;
        }
        const lines = Math.min(ta.value.split('\n').length, fits);
        gutter.textContent = Array.from({ length: lines }, (n, i) => String(i + 1)).join('\n');
        gutter.style.top = borderT + 'px';
        gutter.style.left = borderL + 'px';
        gutter.style.height = `${Math.min(boxH, ta.clientHeight)}px`;
        gutter.style.paddingTop = `${padT}px`;
        gutter.style.background = cs.backgroundColor;
      };
      paint();
      const observer = new ResizeObserver(paint);
      observer.observe(ta);
      ta.addEventListener('input', paint);
      return () => {
        observer.disconnect();
        ta.removeEventListener('input', paint);
      };
    }, []);
    return (
      <div
        ref={(node) => {
          boxRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        data-pds-code
        {...props}
        className={cn('relative inline-block w-96 pds-code', textareaCodeSizeVariants({ size }))}
      >
        <textarea
          rows={rows}
          defaultValue={defaultValue}
          placeholder={placeholder}
          disabled={disabled}
          onInput={(event) => {
            if (autoGrow) growToContent(event.currentTarget as unknown as HTMLTextAreaElement);
          }}
          className={cn(
            'font-mono whitespace-pre',
            textareaVariants({ size, tone: tone ?? fieldStyle }),
          )}
        />
        <div aria-hidden data-pds-code-gutter className="absolute pointer-events-none" />
        <Button
          size="mini"
          aria-label="Copy code"
          onClick={(event) => {
            const box = (event.currentTarget as HTMLElement).closest('[data-pds-code]');
            const ta = box?.querySelector('textarea');
            if (ta) {
              const clip = (
                navigator as unknown as {
                  clipboard?: { writeText?: (text: string) => Promise<void> };
                }
              ).clipboard;
              clip?.writeText?.(ta.value)?.catch(() => {});
            }
          }}
        >
          <Icon name="copy" size="mini" />
        </Button>
      </div>
    );
  },
);
TextareaCode.displayName = 'TextareaCode';

export { Textarea, TextareaCode };
