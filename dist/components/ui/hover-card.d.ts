import * as React from 'react';
declare const HoverCard: ({ open, defaultOpen, onOpenChange, openDelay, closeDelay, children, }: {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    openDelay?: number;
    closeDelay?: number;
    children?: React.ReactNode;
}) => React.JSX.Element;
declare const HoverCardTrigger: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLElement> & {
    asChild?: boolean;
    children?: React.ReactNode;
} & React.RefAttributes<HTMLElement>>;
type HoverCardSide = 'top' | 'right' | 'bottom' | 'left';
type HoverCardAlign = 'start' | 'center' | 'end';
declare const HoverCardContent: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & {
    side?: HoverCardSide;
    align?: HoverCardAlign;
    sideOffset?: number;
} & React.RefAttributes<HTMLDivElement>>;
export { HoverCard, HoverCardTrigger, HoverCardContent };
