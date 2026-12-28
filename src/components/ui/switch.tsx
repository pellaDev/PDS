import * as React from 'react';
import './switch.css';
import { cn } from '../../lib/utils';
import { Label } from './label';

export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;

  labelClassName?: string;
}

export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { label, disabled, className, labelClassName, ...props },
  ref,
) {
  return (
    <Label style={{ display: 'inline-flex' }} className={className}>
      <span className="pds-toggle" data-disabled={disabled || undefined}>
        <input ref={ref} type="checkbox" disabled={disabled} {...props} />
        <span className="pds-toggle__switch" aria-hidden>
          <span className="pds-toggle__thumb" />
        </span>
        {label ? <span className={cn('pds-toggle__label', labelClassName)}>{label}</span> : null}
      </span>
    </Label>
  );
});

Switch.displayName = 'Pella Switch';

export interface SwitchIconProps extends SwitchProps {
  icon?: React.ReactNode;

  iconOn?: React.ReactNode;
  iconOff?: React.ReactNode;
}

export const SwitchIcon = React.forwardRef<HTMLInputElement, SwitchIconProps>(function SwitchIcon(
  { icon, iconOn, iconOff, label, disabled, className, labelClassName, ...props },
  ref,
) {
  const off = iconOff ?? icon;
  const on = iconOn ?? icon;
  return (
    <Label style={{ display: 'inline-flex' }} className={className}>
      <span className="pds-toggle pds-toggle--icon" data-disabled={disabled || undefined}>
        <input ref={ref} type="checkbox" disabled={disabled} {...props} />
        <span className="pds-toggle__switch" aria-hidden>
          <span className="pds-toggle__knob" />
          <span className="pds-toggle__cell pds-toggle__cell--off">{off}</span>
          <span className="pds-toggle__cell pds-toggle__cell--on">{on}</span>
        </span>
        {label ? <span className={cn('pds-toggle__label', labelClassName)}>{label}</span> : null}
      </span>
    </Label>
  );
});

SwitchIcon.displayName = 'Pella SwitchIcon';
