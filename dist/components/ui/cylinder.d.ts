import * as React from 'react';
import { type VariantProps } from 'class-variance-authority';
import './cylinder.css';
declare const cylinderVariants: (props?: ({
    size?: "small" | "mini" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
type CylinderVariants = VariantProps<typeof cylinderVariants>;
export type CylinderOption = {
    value: string;
    label: string;
};
export interface CylinderProps extends React.HTMLAttributes<HTMLDivElement>, CylinderVariants {
    options: CylinderOption[];
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    disabled?: boolean;
}
export declare function Cylinder({ className, size, options, value, defaultValue, onValueChange, open, defaultOpen, onOpenChange, disabled, ...rest }: CylinderProps): React.JSX.Element;
export { cylinderVariants };
