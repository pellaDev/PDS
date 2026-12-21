import * as React from 'react';
import { type VariantProps } from 'class-variance-authority';
import './progress.css';
declare const Progress: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & VariantProps<(props?: ({
    size?: "default" | "thick" | null | undefined;
    color?: "default" | "dynamic" | null | undefined;
    direction?: "ascending" | "descending" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string> & {
    loading?: boolean;
    color?: "default" | "dynamic";
    direction?: "ascending" | "descending";
    label?: React.ReactNode;
    value?: number | null;
    max?: number;
} & React.RefAttributes<HTMLDivElement>>;
export { Progress };
