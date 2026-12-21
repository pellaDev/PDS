import * as React from 'react';
import './chat.css';
declare function ChatMessage({ role, avatar, name, time, date, className, children, ...props }: React.ComponentProps<'div'> & {
    role: 'assistant' | 'user';
    avatar?: React.ReactNode;
    name?: React.ReactNode;
    time?: React.ReactNode;
    date?: React.ReactNode;
}): React.JSX.Element;
declare function ChatProcess({ kind, icon, label, summary, defaultOpen, className, children, ...props }: React.ComponentProps<'div'> & {
    kind: 'think' | 'code' | 'tool';
    icon?: React.ReactNode;
    label: React.ReactNode;
    summary?: React.ReactNode;
    defaultOpen?: boolean;
}): React.JSX.Element;
declare function ChatStatus({ icon, label, className, ...props }: React.ComponentProps<'div'> & {
    icon?: React.ReactNode;
    label?: React.ReactNode;
}): React.JSX.Element;
declare function ChatFooter({ className, children, ...props }: React.ComponentProps<'div'>): React.JSX.Element;
declare function ChatFooterItem({ icon, legend, className, children, ...props }: React.ComponentProps<'span'> & {
    icon?: React.ReactNode;
    legend?: React.ReactNode;
}): React.JSX.Element;
export { ChatFooter, ChatFooterItem, ChatMessage, ChatProcess, ChatStatus };
