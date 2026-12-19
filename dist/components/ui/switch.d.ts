import * as React from 'react';
import './switch.css';
export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
    label?: string;
    labelClassName?: string;
}
export declare const Switch: React.ForwardRefExoticComponent<SwitchProps & React.RefAttributes<HTMLInputElement>>;
export interface SwitchIconProps extends SwitchProps {
    icon?: React.ReactNode;
    iconOn?: React.ReactNode;
    iconOff?: React.ReactNode;
}
export declare const SwitchIcon: React.ForwardRefExoticComponent<SwitchIconProps & React.RefAttributes<HTMLInputElement>>;
