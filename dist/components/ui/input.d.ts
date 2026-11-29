import * as React from 'react';
import { type VariantProps } from 'class-variance-authority';
import './field.css';
import './input.css';
declare const inputVariants: (props?: ({
    size?: "sm" | "lg" | null | undefined;
    tone?: "fill" | "outline" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
export interface InputProps extends Omit<React.ComponentPropsWithoutRef<'input'>, 'size'>, VariantProps<typeof inputVariants> {
}
declare const Input: React.ForwardRefExoticComponent<InputProps & React.RefAttributes<HTMLInputElement>>;
export interface InputSpinProps extends Omit<React.ComponentPropsWithoutRef<'div'>, 'size'>, VariantProps<typeof inputVariants> {
    defaultValue?: number;
    min?: number;
    max?: number;
    step?: number;
    placeholder?: string;
}
declare const InputSpin: React.ForwardRefExoticComponent<InputSpinProps & React.RefAttributes<HTMLDivElement>>;
export { Input, InputSpin };
