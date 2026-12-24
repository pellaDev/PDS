import * as React from 'react';
export interface ModalContextValue {
    isOpen: boolean;
    presence: ModalPresenceState;
    open: () => void;
    close: () => void;
    triggerRef: React.RefObject<HTMLElement | null>;
    contentId: string;
    titleId: string;
    descriptionId: string;
    role: 'dialog' | 'alertdialog';
}
export declare function useModalContext(): ModalContextValue;
export declare function ModalProvider({ open, defaultOpen, onOpenChange, role, children, }: {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    role?: 'dialog' | 'alertdialog';
    children?: React.ReactNode;
}): React.JSX.Element;
type ModalPresenceState = 'open' | 'closed' | 'absent';
export declare const ModalTrigger: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLElement> & {
    asChild?: boolean;
    children?: React.ReactNode;
} & React.RefAttributes<HTMLElement>>;
export declare const ModalClose: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLButtonElement> & {
    asChild?: boolean;
    children?: React.ReactNode;
} & React.RefAttributes<HTMLButtonElement>>;
export declare function useModalPortaled(): boolean;
export declare function ModalPortal({ container, children, }: {
    container?: Element | DocumentFragment | null;
    children?: React.ReactNode;
}): React.ReactPortal | null;
export declare const ModalOverlay: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>>;
export declare const ModalContent: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & {
    children?: React.ReactNode | undefined;
} & React.RefAttributes<HTMLDivElement>>;
export declare const ModalTitle: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLHeadingElement> & React.RefAttributes<HTMLHeadingElement>>;
export declare const ModalDescription: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLParagraphElement> & React.RefAttributes<HTMLParagraphElement>>;
export {};
