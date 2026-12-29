import * as React from 'react';
import { type VariantProps } from 'class-variance-authority';
import './scrollbar.css';
declare function Sheet({ open, defaultOpen, onOpenChange, children, }: {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    children?: React.ReactNode;
}): React.JSX.Element;
declare function SheetPortal({ container, children, }: {
    container?: Element | DocumentFragment | null;
    children?: React.ReactNode;
}): React.JSX.Element;
declare const SheetTrigger: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLElement> & {
    asChild?: boolean;
    children?: React.ReactNode;
} & React.RefAttributes<HTMLElement>>;
declare const SheetClose: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLButtonElement> & {
    asChild?: boolean;
    children?: React.ReactNode;
} & React.RefAttributes<HTMLButtonElement>>;
declare const SheetEdgeTrigger: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & {
    side?: "left" | "right";
    height?: "full" | "tall" | "medium" | "short";
} & React.RefAttributes<HTMLDivElement>>;
declare const SheetOverlay: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>>;
declare const sheetVariants: (props?: ({
    size?: "large" | "default" | null | undefined;
    side?: "left" | "bottom" | "top" | "right" | null | undefined;
    inset?: boolean | null | undefined;
    height?: "medium" | "short" | "full" | "tall" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
interface SheetContentProps extends React.ComponentPropsWithoutRef<'div'>, VariantProps<typeof sheetVariants> {
    coverage?: number;
    children?: React.ReactNode;
}
declare const SheetContent: React.ForwardRefExoticComponent<SheetContentProps & React.RefAttributes<HTMLDivElement>>;
declare const SheetHeader: {
    ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>): React.JSX.Element;
    displayName: string;
};
declare const SheetFooter: {
    ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>): React.JSX.Element;
    displayName: string;
};
declare const SheetTitle: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLHeadingElement> & React.RefAttributes<HTMLHeadingElement>>;
declare const SheetDescription: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLParagraphElement> & React.RefAttributes<HTMLParagraphElement>>;
export { Sheet, SheetPortal, SheetOverlay, SheetTrigger, SheetClose, SheetEdgeTrigger, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription, };
