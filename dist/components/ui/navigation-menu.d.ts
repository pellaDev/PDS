import * as React from 'react';
import './menu-list.css';
declare const navigationMenuTriggerStyle: (props?: import("class-variance-authority/types").ClassProp | undefined) => string;
type NavigationMenuProps = {
    className?: string;
    children?: React.ReactNode;
    viewport?: boolean;
} & Record<string, unknown>;
declare const NavigationMenu: React.ForwardRefExoticComponent<Omit<NavigationMenuProps, "ref"> & React.RefAttributes<HTMLElement>>;
type NavigationMenuListProps = {
    className?: string;
    children?: React.ReactNode;
} & Record<string, unknown>;
declare const NavigationMenuList: React.ForwardRefExoticComponent<Omit<NavigationMenuListProps, "ref"> & React.RefAttributes<HTMLUListElement>>;
type NavigationMenuItemProps = {
    value?: string;
    className?: string;
    children?: React.ReactNode;
} & Record<string, unknown>;
declare function NavigationMenuItem({ value, className, children, ...rest }: NavigationMenuItemProps): React.JSX.Element;
declare namespace NavigationMenuItem {
    var displayName: string;
}
type NavigationMenuTriggerProps = {
    className?: string;
    children?: React.ReactNode;
    disabled?: boolean;
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
    onPointerEnter?: React.PointerEventHandler<HTMLButtonElement>;
    onKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>;
} & Record<string, unknown>;
declare const NavigationMenuTrigger: React.ForwardRefExoticComponent<Omit<NavigationMenuTriggerProps, "ref"> & React.RefAttributes<HTMLButtonElement>>;
type NavigationMenuContentProps = {
    className?: string;
    forceMount?: boolean;
    children?: React.ReactNode;
} & Record<string, unknown>;
declare const NavigationMenuContent: React.ForwardRefExoticComponent<Omit<NavigationMenuContentProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
type NavigationMenuLinkProps = {
    className?: string;
    children?: React.ReactNode;
} & Record<string, unknown>;
declare function NavigationMenuLink({ className, children, ...rest }: NavigationMenuLinkProps): React.JSX.Element;
declare namespace NavigationMenuLink {
    var displayName: string;
}
type NavigationMenuViewportProps = {
    className?: string;
} & Record<string, unknown>;
declare const NavigationMenuViewport: React.ForwardRefExoticComponent<Omit<NavigationMenuViewportProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
type NavigationMenuIndicatorProps = {
    className?: string;
} & Record<string, unknown>;
declare const NavigationMenuIndicator: React.ForwardRefExoticComponent<Omit<NavigationMenuIndicatorProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export { navigationMenuTriggerStyle, NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuContent, NavigationMenuTrigger, NavigationMenuLink, NavigationMenuIndicator, NavigationMenuViewport, };
