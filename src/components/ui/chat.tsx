import * as React from 'react';
import { Icon } from './icon';

import { cn } from '../../lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible';
import { Separator } from './separator';
import { Button } from './button';
import { Spinner } from './spinner';
import './chat.css';

function ChatMessage({
  role,
  avatar,
  name,
  time,
  date,
  className,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  role: 'assistant' | 'user';

  avatar?: React.ReactNode;

  name?: React.ReactNode;

  time?: React.ReactNode;

  date?: React.ReactNode;
}) {
  const textRef = React.useRef<HTMLDivElement>(null);
  const [copied, setCopied] = React.useState(false);
  const copyTimer = React.useRef<number | undefined>(undefined);
  const copy = () => {
    const text = textRef.current?.textContent ?? '';
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1500);
  };
  const copyButton = (
    <Button
      size="mini"
      shape="icon"
      variant="link"
      aria-label={copied ? 'Copied' : 'Copy message'}
      onClick={copy}
    >
      {copied ? <Icon name="check" size="mini" /> : <Icon name="copy" size="mini" />}
    </Button>
  );
  return (
    <div
      data-slot="chat-message"
      data-role={role}
      className={cn('pds-chat-message', className)}
      {...props}
    >
      {avatar ? (
        <div data-slot="chat-message-avatar" className="pds-chat-message-avatar">
          {avatar}
        </div>
      ) : null}
      <div data-slot="chat-message-body" className="pds-chat-message-body">
        {name ? (
          <p data-slot="chat-message-name" className="pds-chat-message-name">
            {name}
          </p>
        ) : null}
        <div ref={textRef} data-slot="chat-message-text" className="pds-chat-message-text">
          {children}
        </div>
      </div>
      {}
      <div data-slot="chat-message-meta" className="pds-chat-message-meta">
        {role === 'assistant' ? copyButton : null}
        {date ? (
          <span data-slot="chat-message-date" className="pds-chat-message-date">
            {date}
          </span>
        ) : null}
        {time ? (
          <span data-slot="chat-message-time" className="pds-chat-message-time">
            {time}
          </span>
        ) : null}
        {role === 'user' ? copyButton : null}
      </div>
    </div>
  );
}

function ChatProcess({
  kind,
  icon,
  label,
  summary,
  defaultOpen,
  className,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  kind: 'think' | 'code' | 'tool';

  icon?: React.ReactNode;

  label: React.ReactNode;

  summary?: React.ReactNode;

  defaultOpen?: boolean;
}) {
  return (
    <Collapsible
      data-slot="chat-process"
      data-kind={kind}
      defaultOpen={defaultOpen ?? kind === 'code'}
      className={cn('pds-chat-process', className)}
      {...props}
    >
      <CollapsibleTrigger className="pds-chat-process-row">
        {icon ? (
          <span data-slot="chat-process-icon" className="pds-chat-process-icon">
            {icon}
          </span>
        ) : null}
        <span data-slot="chat-process-label" className="pds-chat-process-label">
          {label}
        </span>
        <span data-slot="chat-process-summary" className="pds-chat-process-summary">
          {summary}
        </span>
        <Icon
          name="chevron-down"
          size="mini"
          aria-hidden="true"
          data-slot="chat-process-chevron"
          className="pds-chat-process-chevron"
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="pds-chat-process-content">
        {children ? (
          <div data-slot="chat-process-children" className="pds-chat-process-children">
            {}
            {}
            {kind === 'code' ? (
              <Separator orientation="vertical" decorative className="h-auto self-stretch" />
            ) : null}
            <div className="pds-chat-process-children-list">{children}</div>
          </div>
        ) : null}
      </CollapsibleContent>
    </Collapsible>
  );
}

function ChatStatus({
  icon,
  label,
  className,
  ...props
}: React.ComponentProps<'div'> & {
  icon?: React.ReactNode;

  label?: React.ReactNode;
}) {
  return (
    <div data-slot="chat-status" className={cn('pds-chat-status', className)} {...props}>
      <div data-slot="chat-status-rule" className="pds-chat-status-rule" />
      <div data-slot="chat-status-row" className="pds-chat-status-row">
        <span data-slot="chat-status-icon" className="pds-chat-status-icon">
          {icon ?? <Spinner />}
        </span>
        <span data-slot="chat-status-label" className="pds-chat-status-label">
          {label}
        </span>
      </div>
    </div>
  );
}

function ChatFooter({ className, children, ...props }: React.ComponentProps<'div'>) {
  return (
    <div data-slot="chat-footer" className={cn('pds-chat-footer', className)} {...props}>
      {children}
    </div>
  );
}

function ChatFooterItem({
  icon,
  legend,
  className,
  children,
  ...props
}: React.ComponentProps<'span'> & {
  icon?: React.ReactNode;

  legend?: React.ReactNode;
}) {
  return (
    <span data-slot="chat-footer-item" className={cn('pds-chat-footer-item', className)} {...props}>
      <span data-slot="chat-footer-item-icon" className="pds-chat-footer-item-icon">
        {icon}
      </span>
      <span data-slot="chat-footer-item-value" className="pds-chat-footer-item-value">
        {children}
      </span>
      {legend ? (
        <span data-slot="chat-footer-item-legend" className="pds-chat-footer-item-legend">
          {legend}
        </span>
      ) : null}
    </span>
  );
}

export { ChatFooter, ChatFooterItem, ChatMessage, ChatProcess, ChatStatus };
