import * as React from 'react';
interface SliderProps extends Omit<React.ComponentPropsWithoutRef<'span'>, 'defaultValue'> {
    name?: string;
    min?: number;
    max?: number;
    step?: number;
    orientation?: 'horizontal' | 'vertical';
    disabled?: boolean;
    minStepsBetweenThumbs?: number;
    defaultValue?: number | number[];
    value?: number | number[];
    onValueChange?: (value: number[]) => void;
    onValueCommit?: (value: number[]) => void;
    inverted?: boolean;
    form?: string;
}
declare const Slider: React.ForwardRefExoticComponent<SliderProps & React.RefAttributes<HTMLSpanElement>>;
export { Slider };
