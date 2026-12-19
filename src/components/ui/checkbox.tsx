import * as React from 'react';
import { cn } from '../../lib/utils';
import './checkbox.css';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: string;

  glyph?: React.ReactNode;

  glyphOn?: React.ReactNode;
  glyphOff?: React.ReactNode;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, glyph, glyphOn, glyphOff, disabled, ...props }, ref) => {
    const hasGlyph = glyph !== undefined || glyphOn !== undefined || glyphOff !== undefined;
    return (
      <label
        className={cn('pds-checkbox', hasGlyph ? 'pds-checkbox--glyph' : '', className)}
        {...(disabled ? { 'data-disabled': true } : {})}
      >
        <input type="checkbox" ref={ref} disabled={disabled} {...props} />
        <span className="pds-checkbox__icon" aria-hidden>
          {hasGlyph ? (
            <>
              <span className="pds-checkbox__glyph pds-checkbox__glyph--off">
                {glyphOff ?? glyph}
              </span>
              <span className="pds-checkbox__glyph pds-checkbox__glyph--on">
                {glyphOn ?? glyph}
              </span>
            </>
          ) : (
            <svg viewBox="0 0 16 16" width="16" height="16">
              <path
                d="M3.4 8.6l3 3L12.6 5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </span>
        <span className="pds-checkbox__label">{label}</span>
      </label>
    );
  },
);

Checkbox.displayName = 'Checkbox';

export { Checkbox };
