import { type ComponentType, type ReactNode } from 'react';
import { type LucideProps } from 'lucide-react';
export declare const ICON_SIZES: {
    readonly mini: 16;
    readonly small: 20;
    readonly large: 24;
};
export type IconSizeName = keyof typeof ICON_SIZES;
export type PdsIconName = 'arrow-left' | 'arrow-right' | 'battery-full' | 'check' | 'chevron-down' | 'chevron-left' | 'chevron-right' | 'chevron-up' | 'circle' | 'copy' | 'grip-vertical' | 'loader' | 'menu' | 'minus' | 'more-horizontal' | 'panel-left' | 'rotate-ccw' | 'search' | 'signal' | 'wifi' | 'x';
export type PdsIconComponent = ComponentType<LucideProps>;
export type PdsIconSet = Partial<Record<PdsIconName, PdsIconComponent>>;
declare const defaultIconSet: Record<PdsIconName, PdsIconComponent>;
declare const IconSetContext: import("react").Context<Partial<Record<PdsIconName, PdsIconComponent>>>;
export declare function IconSetProvider({ icons, children }: {
    icons: PdsIconSet;
    children: ReactNode;
}): import("react").JSX.Element;
export declare function Icon({ name, size, ...props }: Omit<LucideProps, 'size'> & {
    name: PdsIconName;
    size?: number | IconSizeName;
}): import("react").JSX.Element;
export { defaultIconSet, IconSetContext };
