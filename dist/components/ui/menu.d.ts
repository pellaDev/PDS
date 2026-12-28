import * as React from 'react';
import './menu.css';
import './scrollbar.css';
export type MenuMode = 'dropdown' | 'context';
declare function MenuRoot({ mode, open, defaultOpen, onOpenChange, children, ...rest }: {
    mode?: MenuMode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    children?: React.ReactNode;
} & Record<string, unknown>): React.JSX.Element;
declare function MenuTrigger({ className, asChild, children, ...rest }: {
    className?: string;
    asChild?: boolean;
    children?: React.ReactNode;
} & Record<string, unknown>): React.JSX.Element;
declare function MenuContent({ className, sideOffset, align, wide, children, ...rest }: {
    className?: string;
    sideOffset?: number;
    align?: 'start' | 'center' | 'end';
    wide?: boolean;
    children?: React.ReactNode;
} & Record<string, unknown>): React.JSX.Element | null;
export type MenuItemFormat = 'label' | 'avatar-label-tags';
declare function MenuItem({ className, inset, format, disabled, onSelect, children, ...rest }: {
    className?: string;
    inset?: boolean;
    format?: MenuItemFormat;
    disabled?: boolean;
    onSelect?: () => void;
    children?: React.ReactNode;
} & Record<string, unknown>): React.JSX.Element;
declare function MenuCheckboxItem({ className, checked, onCheckedChange, disabled, children, ...rest }: {
    className?: string;
    checked?: boolean | 'indeterminate';
    onCheckedChange?: (checked: boolean) => void;
    disabled?: boolean;
    children?: React.ReactNode;
} & Record<string, unknown>): React.JSX.Element;
declare function MenuRadioGroup({ value, onValueChange, children, ...rest }: {
    value?: string;
    onValueChange?: (value: string) => void;
    children?: React.ReactNode;
} & Record<string, unknown>): React.JSX.Element;
type RadioItemProps = {
    value?: string;
};
declare function MenuRadioItem({ className, value, disabled, children, ...rest }: {
    className?: string;
    value?: string;
    disabled?: boolean;
    children?: React.ReactNode;
} & RadioItemProps & Record<string, unknown>): React.JSX.Element;
declare function MenuLabel({ className, inset, children, ...rest }: {
    className?: string;
    inset?: boolean;
    children?: React.ReactNode;
} & Record<string, unknown>): React.JSX.Element;
declare function MenuSeparator({ className, ...rest }: {
    className?: string;
} & Record<string, unknown>): React.JSX.Element;
declare function MenuShortcut({ className, ...rest }: React.HTMLAttributes<HTMLSpanElement>): React.JSX.Element;
declare function MenuSub({ children }: {
    children?: React.ReactNode;
}): React.JSX.Element;
declare function MenuSubTrigger({ className, inset, children, ...rest }: {
    className?: string;
    inset?: boolean;
    children?: React.ReactNode;
} & Record<string, unknown>): React.JSX.Element;
declare function MenuSubContent({ className, children, ...rest }: {
    className?: string;
    children?: React.ReactNode;
} & Record<string, unknown>): React.JSX.Element | null;
export declare const Menu: typeof MenuRoot & {
    Trigger: typeof MenuTrigger;
    Content: typeof MenuContent;
    Item: typeof MenuItem;
    CheckboxItem: typeof MenuCheckboxItem;
    RadioGroup: typeof MenuRadioGroup;
    RadioItem: typeof MenuRadioItem;
    Label: typeof MenuLabel;
    Separator: typeof MenuSeparator;
    Shortcut: typeof MenuShortcut;
    Sub: typeof MenuSub;
    SubTrigger: typeof MenuSubTrigger;
    SubContent: typeof MenuSubContent;
};
export {};
