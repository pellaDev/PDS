import * as React from 'react';
import { Button } from './button';
import './chat-input.css';
declare function ChatInputTopbar({ icon, actions, collapsible, open, defaultOpen, onOpenChange, panel, triggerLabel, className, children, ...props }: React.ComponentProps<'div'> & {
    icon?: React.ReactNode;
    actions?: React.ReactNode;
    collapsible?: boolean;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    panel?: React.ReactNode;
    triggerLabel?: string;
}): React.JSX.Element;
declare function ChatInputActions({ left, right, className, ...props }: React.ComponentProps<'div'> & {
    left?: React.ReactNode;
    right?: React.ReactNode;
}): React.JSX.Element;
declare function ChatInputAction({ avatar, icon, label, className, children, ...props }: React.ComponentProps<typeof Button> & {
    avatar?: React.ReactNode;
    icon?: React.ReactNode;
    label?: React.ReactNode;
}): React.JSX.Element;
declare const ChatInputField: React.ForwardRefExoticComponent<Omit<Omit<React.DetailedHTMLProps<React.TextareaHTMLAttributes<HTMLTextAreaElement>, HTMLTextAreaElement>, "ref">, "className"> & {
    actions?: React.ReactNode;
    tone?: "fill" | "outline";
    autoGrow?: boolean;
    className?: string;
} & React.RefAttributes<HTMLTextAreaElement>>;
declare function ChatInput({ topbar, className, children, ...props }: React.ComponentProps<'div'> & {
    topbar?: React.ReactNode;
}): React.JSX.Element;
export { ChatInput, ChatInputAction, ChatInputActions, ChatInputField, ChatInputTopbar };
