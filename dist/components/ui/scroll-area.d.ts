import * as React from 'react';
import './scroll-area.css';
declare const ScrollArea: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    rail?: "hover" | "always";
} & React.RefAttributes<HTMLDivElement>>;
declare const ScrollBar: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    orientation?: "vertical" | "horizontal";
    scrolling?: boolean;
} & React.RefAttributes<HTMLDivElement>>;
export { ScrollArea, ScrollBar };
