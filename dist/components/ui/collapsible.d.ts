import * as React from 'react';
interface CollapsibleProps extends React.ComponentPropsWithoutRef<'div'> {
    defaultOpen?: boolean;
    open?: boolean;
    disabled?: boolean;
    onOpenChange?: (open: boolean) => void;
}
declare const Collapsible: React.ForwardRefExoticComponent<CollapsibleProps & React.RefAttributes<HTMLDivElement>>;
interface CollapsibleTriggerProps extends React.ComponentPropsWithoutRef<'button'> {
    asChild?: boolean;
}
declare const CollapsibleTrigger: React.ForwardRefExoticComponent<CollapsibleTriggerProps & React.RefAttributes<HTMLButtonElement>>;
interface CollapsibleContentProps extends React.ComponentPropsWithoutRef<'div'> {
    forceMount?: true;
}
declare const CollapsibleContent: React.ForwardRefExoticComponent<CollapsibleContentProps & React.RefAttributes<HTMLDivElement>>;
export { Collapsible, CollapsibleTrigger, CollapsibleContent };
