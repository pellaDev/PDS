import * as React from 'react';
import './command.css';
import './menu.css';
import './menu-list.css';
import './scrollbar.css';
import { Dialog } from './dialog';
type DialogProps = React.ComponentProps<typeof Dialog>;
declare const Command: React.ForwardRefExoticComponent<{
    className?: string;
    onSelect?: (value: string) => void;
    children?: React.ReactNode;
} & React.RefAttributes<HTMLDivElement>>;
declare const CommandDialog: ({ children, ...props }: DialogProps) => React.JSX.Element;
declare const CommandInput: React.ForwardRefExoticComponent<Omit<Omit<React.DetailedHTMLProps<React.InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>, "ref">, "size"> & {
    size?: "sm" | "lg";
    onValueChange?: (value: string) => void;
} & React.RefAttributes<HTMLInputElement>>;
declare const CommandList: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>>;
declare const CommandEmpty: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>>;
declare const CommandGroup: React.ForwardRefExoticComponent<{
    heading?: string;
    className?: string;
    children?: React.ReactNode;
} & React.RefAttributes<HTMLDivElement>>;
declare const CommandSeparator: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLHRElement> & React.RefAttributes<HTMLHRElement>>;
declare const CommandItem: React.ForwardRefExoticComponent<{
    disabled?: boolean;
    onSelect?: (value: string) => void;
    value?: string;
    className?: string;
    children?: React.ReactNode;
} & React.RefAttributes<HTMLDivElement>>;
declare const CommandShortcut: {
    ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>): React.JSX.Element;
    displayName: string;
};
export { Command, CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut, CommandSeparator, };
