import * as React from 'react';
import './chat-rich-bar.css';
declare function ChatRichBar({ icon, title, description, actions, triggerLabel, open, defaultOpen, onOpenChange, className, children, ...props }: React.ComponentProps<'div'> & {
    icon?: React.ReactNode;
    title: React.ReactNode;
    description?: React.ReactNode;
    actions?: React.ReactNode;
    triggerLabel?: string;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
}): React.JSX.Element;
export { ChatRichBar };
