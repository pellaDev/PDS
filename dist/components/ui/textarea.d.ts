import * as React from 'react';
import { type VariantProps } from 'class-variance-authority';
import './field.css';
import './scrollbar.css';
import './textarea.css';
declare const textareaVariants: (props?: ({
    size?: "sm" | "lg" | null | undefined;
    tone?: "fill" | "outline" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
export interface TextareaCodeProps extends Omit<React.ComponentPropsWithoutRef<'div'>, 'size'>, VariantProps<typeof textareaVariants> {
    defaultValue?: string;
    placeholder?: string;
    disabled?: boolean;
    rows?: number;
    editable?: boolean;
    autoGrow?: boolean;
}
export interface TextareaProps extends React.ComponentPropsWithoutRef<'textarea'>, VariantProps<typeof textareaVariants> {
    autoGrow?: boolean;
}
declare const Textarea: React.ForwardRefExoticComponent<TextareaProps & React.RefAttributes<HTMLTextAreaElement>>;
declare const TextareaCode: React.ForwardRefExoticComponent<TextareaCodeProps & React.RefAttributes<HTMLDivElement>>;
export { Textarea, TextareaCode };
