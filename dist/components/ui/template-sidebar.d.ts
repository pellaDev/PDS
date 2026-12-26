import * as React from 'react';
import type { ImperativePanelHandle } from 'react-resizable-panels';
declare const TemplateSidebarLeft: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & {
    order?: number;
    defaultSize?: number;
    minSize?: number;
    children?: React.ReactNode;
} & React.RefAttributes<ImperativePanelHandle>>;
declare const TemplateSidebarRight: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & {
    order?: number;
    defaultSize?: number;
    minSize?: number;
    children?: React.ReactNode;
} & React.RefAttributes<ImperativePanelHandle>>;
export { TemplateSidebarLeft, TemplateSidebarRight };
