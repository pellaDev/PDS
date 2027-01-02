import * as React from 'react';
import { type VariantProps } from 'class-variance-authority';
import './avatar.css';
type AvatarImageLoadingStatus = 'idle' | 'loading' | 'loaded' | 'error';
declare const Avatar: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLSpanElement>, HTMLSpanElement>, "ref"> & VariantProps<(props?: ({
    size?: "default" | "xs" | "sm" | null | undefined;
    shape?: "circle" | "roundedSquare" | null | undefined;
    interactive?: "static" | "interactive" | null | undefined;
    state?: "default" | "error" | "loading" | null | undefined;
    blurred?: boolean | null | undefined;
    selected?: boolean | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string> & React.RefAttributes<HTMLSpanElement>>;
declare const AvatarImage: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.ImgHTMLAttributes<HTMLImageElement>, HTMLImageElement>, "ref"> & {
    src: string;
    onLoadingStatusChange?: (status: AvatarImageLoadingStatus) => void;
} & React.RefAttributes<HTMLImageElement>>;
declare const AvatarFallback: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLSpanElement>, HTMLSpanElement>, "ref"> & {
    delayMs?: number;
} & React.RefAttributes<HTMLSpanElement>>;
declare const AvatarIcon: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLSpanElement>, HTMLSpanElement>, "ref"> & React.RefAttributes<HTMLSpanElement>>;
declare const AvatarStack: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & {
    shape?: "circle" | "roundedSquare";
    count?: number;
    interactive?: "static" | "interactive";
} & React.RefAttributes<HTMLDivElement>>;
export { Avatar, AvatarImage, AvatarFallback, AvatarIcon, AvatarStack };
