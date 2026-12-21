import * as React from 'react';
import { type MenuItemFormat } from './menu';
import './menu-list.css';
import './menu.css';
import './scrollbar.css';
declare function MenubarMenu({ children }: {
    children?: React.ReactNode;
}): React.JSX.Element;
declare function MenubarGroup({ children }: {
    children?: React.ReactNode;
}): React.JSX.Element;
declare function MenubarPortal({ children }: {
    children?: React.ReactNode;
}): React.JSX.Element;
declare const Menubar: React.ForwardRefExoticComponent<Omit<{
    className?: string;
    children?: React.ReactNode;
} & Record<string, unknown>, "ref"> & React.RefAttributes<HTMLDivElement>>;
declare const MenubarTrigger: React.ForwardRefExoticComponent<Omit<{
    className?: string;
    children?: React.ReactNode;
} & Record<string, unknown>, "ref"> & React.RefAttributes<HTMLButtonElement>>;
declare const MenubarSubTrigger: React.ForwardRefExoticComponent<Omit<{
    className?: string;
    inset?: boolean;
    children?: React.ReactNode;
} & Record<string, unknown>, "ref"> & React.RefAttributes<HTMLDivElement>>;
declare const MenubarSubContent: React.ForwardRefExoticComponent<Omit<{
    className?: string;
    children?: React.ReactNode;
} & Record<string, unknown>, "ref"> & React.RefAttributes<HTMLDivElement>>;
declare function MenubarSub({ children }: {
    children?: React.ReactNode;
}): React.JSX.Element;
declare namespace MenubarSub {
    var displayName: string;
}
declare const MenubarContent: React.ForwardRefExoticComponent<Omit<{
    className?: string;
    align?: "start" | "center" | "end";
    alignOffset?: number;
    sideOffset?: number;
    children?: React.ReactNode;
} & Record<string, unknown>, "ref"> & React.RefAttributes<HTMLDivElement>>;
declare const MenubarItem: React.ForwardRefExoticComponent<Omit<{
    className?: string;
    inset?: boolean;
    format?: MenuItemFormat;
    selected?: boolean;
    disabled?: boolean;
    onSelect?: () => void;
    children?: React.ReactNode;
} & Record<string, unknown>, "ref"> & React.RefAttributes<HTMLDivElement>>;
declare const MenubarCheckboxItem: React.ForwardRefExoticComponent<Omit<{
    className?: string;
    checked?: boolean | "indeterminate";
    onCheckedChange?: (checked: boolean) => void;
    disabled?: boolean;
    children?: React.ReactNode;
} & Record<string, unknown>, "ref"> & React.RefAttributes<HTMLDivElement>>;
declare function MenubarRadioGroup({ value, onValueChange, children, }: {
    value?: string;
    onValueChange?: (value: string) => void;
    children?: React.ReactNode;
}): React.JSX.Element;
declare namespace MenubarRadioGroup {
    var displayName: string;
}
declare const MenubarRadioItem: React.ForwardRefExoticComponent<Omit<{
    className?: string;
    value?: string;
    disabled?: boolean;
    children?: React.ReactNode;
} & Record<string, unknown>, "ref"> & React.RefAttributes<HTMLDivElement>>;
declare const MenubarLabel: React.ForwardRefExoticComponent<Omit<{
    className?: string;
    inset?: boolean;
    children?: React.ReactNode;
} & Record<string, unknown>, "ref"> & React.RefAttributes<HTMLDivElement>>;
declare const MenubarSeparator: React.ForwardRefExoticComponent<Omit<{
    className?: string;
} & Record<string, unknown>, "ref"> & React.RefAttributes<HTMLDivElement>>;
declare function MenubarShortcut({ className, ...rest }: React.HTMLAttributes<HTMLSpanElement>): React.JSX.Element;
declare namespace MenubarShortcut {
    var displayname: string;
}
export { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarSeparator, MenubarLabel, MenubarCheckboxItem, MenubarRadioGroup, MenubarRadioItem, MenubarPortal, MenubarSubContent, MenubarSubTrigger, MenubarGroup, MenubarSub, MenubarShortcut, };
