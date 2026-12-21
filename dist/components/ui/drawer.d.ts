import * as React from 'react';
import './drawer.css';
declare function Drawer({ open, defaultOpen, onOpenChange, shouldScaleBackground, children, }: {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    shouldScaleBackground?: boolean;
    children?: React.ReactNode;
}): React.JSX.Element;
declare namespace Drawer {
    var displayName: string;
}
declare const DrawerTrigger: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLElement> & {
    asChild?: boolean;
    children?: React.ReactNode;
} & React.RefAttributes<HTMLElement>>;
declare function DrawerPortal({ container, children, }: {
    container?: Element | DocumentFragment | null;
    children?: React.ReactNode;
}): React.JSX.Element;
declare const DrawerClose: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLButtonElement> & {
    asChild?: boolean;
    children?: React.ReactNode;
} & React.RefAttributes<HTMLButtonElement>>;
declare const DrawerOverlay: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>>;
declare const DrawerContent: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & {
    children?: React.ReactNode | undefined;
} & React.RefAttributes<HTMLDivElement>>;
declare const DrawerHeader: {
    ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>): React.JSX.Element;
    displayName: string;
};
declare const DrawerFooter: {
    ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>): React.JSX.Element;
    displayName: string;
};
declare const DrawerTitle: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLHeadingElement> & React.RefAttributes<HTMLHeadingElement>>;
declare const DrawerDescription: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLParagraphElement> & React.RefAttributes<HTMLParagraphElement>>;
export { Drawer, DrawerPortal, DrawerOverlay, DrawerTrigger, DrawerClose, DrawerContent, DrawerHeader, DrawerFooter, DrawerTitle, DrawerDescription, };
