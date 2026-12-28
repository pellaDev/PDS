import * as React from 'react';
import './markdown.css';
import './scrollbar.css';
export type MarkdownProps = {
    source?: string;
    children?: string;
    className?: string;
} & Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>;
declare const Markdown: React.ForwardRefExoticComponent<{
    source?: string;
    children?: string;
    className?: string;
} & Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & React.RefAttributes<HTMLDivElement>>;
export { Markdown };
