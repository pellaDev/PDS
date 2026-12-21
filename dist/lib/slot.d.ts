import * as React from 'react';
export declare const Slot: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLElement> & {
    asChild?: boolean;
    children?: React.ReactNode;
} & React.RefAttributes<HTMLElement>>;
export declare function Slottable({ children }: {
    children?: React.ReactNode;
}): React.JSX.Element;
export declare namespace Slottable {
    var displayName: string;
}
