import * as React from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { type VariantProps } from 'class-variance-authority';
import './avatar.css';
declare const Avatar: React.ForwardRefExoticComponent<Omit<AvatarPrimitive.AvatarProps & React.RefAttributes<HTMLSpanElement>, "ref"> & VariantProps<(props?: ({
    size?: "default" | "xs" | null | undefined;
    shape?: "circle" | "roundedSquare" | null | undefined;
    interactive?: "interactive" | "static" | null | undefined;
    state?: "default" | "error" | "loading" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string> & React.RefAttributes<HTMLSpanElement>>;
declare const AvatarImage: React.ForwardRefExoticComponent<Omit<AvatarPrimitive.AvatarImageProps & React.RefAttributes<HTMLImageElement>, "ref"> & React.RefAttributes<HTMLImageElement>>;
declare const AvatarFallback: React.ForwardRefExoticComponent<Omit<AvatarPrimitive.AvatarFallbackProps & React.RefAttributes<HTMLSpanElement>, "ref"> & React.RefAttributes<HTMLSpanElement>>;
declare const AvatarStack: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & {
    shape?: "circle" | "roundedSquare";
    count?: number;
} & React.RefAttributes<HTMLDivElement>>;
export { Avatar, AvatarImage, AvatarFallback, AvatarStack };
