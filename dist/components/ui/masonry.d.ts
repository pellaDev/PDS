import * as React from 'react';
import './masonry.css';
declare const Masonry: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & {
    columns?: number;
    flow?: "column" | "row";
} & React.RefAttributes<HTMLDivElement>>;
type MasonryItemProps = React.HTMLAttributes<HTMLDivElement>;
declare const MasonryItem: React.ForwardRefExoticComponent<MasonryItemProps & React.RefAttributes<HTMLDivElement>>;
export { Masonry, MasonryItem };
