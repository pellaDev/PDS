import * as React from 'react';
import { type VariantProps } from 'class-variance-authority';
import './toggle.css';
declare const toggleVariants: (props?: ({
    variant?: "default" | null | undefined;
    size?: "default" | "sm" | "lg" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
type ToggleVariants = VariantProps<typeof toggleVariants>;
interface SingleToggleProps extends React.ComponentPropsWithoutRef<'button'>, ToggleVariants {
    pressed?: boolean;
    defaultPressed?: boolean;
    onPressedChange?: (pressed: boolean) => void;
    type?: undefined;
    asItem?: undefined;
}
interface ToggleGroupBaseProps extends React.ComponentPropsWithoutRef<'div'>, ToggleVariants {
    disabled?: boolean;
    rovingFocus?: boolean;
    orientation?: 'horizontal' | 'vertical';
    loop?: boolean;
    dir?: 'ltr' | 'rtl';
    asItem?: undefined;
}
interface ToggleGroupSingleProps extends ToggleGroupBaseProps {
    type: 'single';
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
}
interface ToggleGroupMultipleProps extends ToggleGroupBaseProps {
    type: 'multiple';
    value?: string[];
    defaultValue?: string[];
    onValueChange?: (value: string[]) => void;
}
interface ToggleItemProps extends React.ComponentPropsWithoutRef<'button'>, ToggleVariants {
    value: string;
    disabled?: boolean;
    asItem: true;
    type?: undefined;
}
type GroupToggleProps = ToggleGroupSingleProps | ToggleGroupMultipleProps;
type ToggleProps = SingleToggleProps | GroupToggleProps | ToggleItemProps;
declare const Toggle: React.ForwardRefExoticComponent<ToggleProps & React.RefAttributes<HTMLElement>>;
export { Toggle, toggleVariants };
