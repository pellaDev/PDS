import * as React from 'react';
import './separator.css';
declare const Separator: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    fade?: boolean;
    orientation?: "horizontal" | "vertical";
    decorative?: boolean;
} & React.RefAttributes<HTMLDivElement>>;
export { Separator };
