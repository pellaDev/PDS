import * as React from 'react';
import { Icon } from './icon';

import { cn } from '../../lib/utils';
import { Button } from './button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible';
import { Separator } from './separator';
import './chat-rich-bar.css';

function ChatRichBar({
  icon,
  title,
  description,
  actions,
  triggerLabel = 'Toggle panel',
  open,
  defaultOpen,
  onOpenChange,
  className,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  icon?: React.ReactNode;

  title: React.ReactNode;

  description?: React.ReactNode;

  actions?: React.ReactNode;

  triggerLabel?: string;

  open?: boolean;

  defaultOpen?: boolean;

  onOpenChange?: (open: boolean) => void;
}) {
  return (
    <Collapsible
      data-slot="chat-rich-bar"
      data-pds-card-tone=""
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      className={cn('pds-chat-rich-bar bg-surface-card', className)}
      {...props}
    >
      <div data-slot="chat-rich-bar-row" className="pds-chat-rich-bar-row">
        {icon ? (
          <span data-slot="chat-rich-bar-tile" className="pds-chat-rich-bar-tile">
            {icon}
          </span>
        ) : null}
        <div data-slot="chat-rich-bar-text" className="pds-chat-rich-bar-text">
          <p data-slot="chat-rich-bar-title" className="pds-chat-rich-bar-title">
            {title}
          </p>
          {description ? (
            <p data-slot="chat-rich-bar-description" className="pds-chat-rich-bar-description">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div data-slot="chat-rich-bar-actions" className="pds-chat-rich-bar-actions">
            {actions}
          </div>
        ) : null}
        {}
        <CollapsibleTrigger asChild>
          <Button
            data-slot="chat-rich-bar-chevron"
            className="pds-chat-rich-bar-chevron"
            size="small"
            shape="icon"
            variant="passive"
            tooltip={triggerLabel}
          >
            <Icon name="chevron-down" size="small" aria-hidden="true" />
          </Button>
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className="pds-chat-rich-bar-content">
        {children ? (
          <>
            {}
            <Separator data-slot="chat-rich-bar-seam" className="pds-chat-rich-bar-seam" />
            <div data-slot="chat-rich-bar-children" className="pds-chat-rich-bar-children">
              {children}
            </div>
          </>
        ) : null}
      </CollapsibleContent>
    </Collapsible>
  );
}

export { ChatRichBar };
