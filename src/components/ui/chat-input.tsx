import * as React from 'react';
import { Icon } from './icon';

import { cn } from '../../lib/utils';
import { usePdsConfig } from '../../config';
import { Button } from './button';
import { growToContent } from './field';
import { Separator } from './separator';
import './chat-input.css';

function ChatInputTopbar({
  icon,
  actions,
  collapsible = false,
  open,
  defaultOpen = false,
  onOpenChange,
  panel,
  triggerLabel = 'Toggle panel',
  className,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  icon?: React.ReactNode;

  actions?: React.ReactNode;

  collapsible?: boolean;

  open?: boolean;

  defaultOpen?: boolean;

  onOpenChange?: (open: boolean) => void;

  panel?: React.ReactNode;

  triggerLabel?: string;
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;
  const panelId = React.useId();
  const toggle = () => {
    const next = !isOpen;
    if (open === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };
  return (
    <div
      data-slot="chat-input-topbar"
      data-collapsible={collapsible ? '' : undefined}
      data-open={collapsible && isOpen ? '' : undefined}
      className={cn('pds-chat-input-topbar', className)}
      {...props}
    >
      <div data-slot="chat-input-topbar-header" className="pds-chat-input-topbar-header">
        {icon ? (
          <span
            data-slot="chat-input-topbar-tile"
            className="pds-chat-input-topbar-tile rounded-full"
          >
            {icon}
          </span>
        ) : null}
        <div data-slot="chat-input-topbar-content" className="pds-chat-input-topbar-content">
          {children}
        </div>
        {actions ? (
          <div data-slot="chat-input-topbar-actions" className="pds-chat-input-topbar-actions">
            {actions}
          </div>
        ) : null}
        {collapsible ? (
          <Button
            data-slot="chat-input-topbar-chevron"
            className="pds-chat-input-topbar-chevron"
            size="mini"
            shape="icon"
            variant="passive"
            tooltip=""
            aria-expanded={isOpen}
            aria-controls={panelId}
            aria-label={triggerLabel}
            onClick={toggle}
          >
            <Icon name="chevron-down" size="mini" />
          </Button>
        ) : null}
      </div>
      {collapsible && isOpen && panel ? (
        <>
          {}
          <Separator data-slot="chat-input-topbar-seam" className="pds-chat-input-topbar-seam" />
          <div
            id={panelId}
            data-slot="chat-input-topbar-panel"
            className="pds-chat-input-topbar-panel"
          >
            {panel}
          </div>
        </>
      ) : null}
    </div>
  );
}

function ChatInputActions({
  left,
  right,
  className,
  ...props
}: React.ComponentProps<'div'> & {
  left?: React.ReactNode;

  right?: React.ReactNode;
}) {
  return (
    <div
      data-slot="chat-input-actions"
      className={cn('pds-chat-input-actions', className)}
      {...props}
    >
      <div data-slot="chat-input-actions-left" className="pds-chat-input-actions-cluster">
        {left}
      </div>
      <div
        data-slot="chat-input-actions-right"
        className="pds-chat-input-actions-cluster pds-chat-input-actions-cluster-right"
      >
        {right}
      </div>
    </div>
  );
}

function ChatInputAction({
  avatar,
  icon,
  label,
  className,
  children,
  ...props
}: React.ComponentProps<typeof Button> & {
  avatar?: React.ReactNode;

  icon?: React.ReactNode;

  label?: React.ReactNode;
}) {
  const pill = label != null;
  return (
    <Button
      data-pill={pill ? '' : undefined}
      shape={pill ? 'label' : 'icon'}
      className={cn('pds-chat-input-action', className)}
      {...props}
    >
      {avatar ? (
        <span data-slot="chat-input-action-avatar" className="pds-chat-input-action-avatar">
          {avatar}
        </span>
      ) : null}
      {pill ? (
        <>
          {icon ? (
            <span data-slot="chat-input-action-icon" className="pds-chat-input-action-icon">
              {icon}
            </span>
          ) : null}
          <span data-slot="chat-input-action-label" className="pds-chat-input-action-label">
            {label}
          </span>
        </>
      ) : (
        (icon ?? children)
      )}
    </Button>
  );
}

const ChatInputField = React.forwardRef<
  HTMLTextAreaElement,
  Omit<React.ComponentPropsWithoutRef<'textarea'>, 'className'> & {
    actions?: React.ReactNode;

    tone?: 'fill' | 'outline';

    autoGrow?: boolean;
    className?: string;
  }
>(
  (
    { actions, tone, autoGrow = true, value, defaultValue, rows, onInput, className, ...props },
    ref,
  ) => {
    const { fieldStyle } = usePdsConfig();
    const effectiveTone = tone ?? fieldStyle;
    const innerRef = React.useRef<HTMLTextAreaElement | null>(null);
    const setRef = (node: HTMLTextAreaElement | null) => {
      innerRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    };

    React.useEffect(() => {
      if (autoGrow && innerRef.current) growToContent(innerRef.current);
    }, [autoGrow, value, defaultValue, rows]);

    return (
      <div
        data-slot="chat-input-field"
        className={cn(
          'pds-field',
          effectiveTone === 'outline' ? 'pds-field--outline' : 'pds-field--fill',
          'pds-chat-input-field',
          className,
        )}
      >
        <textarea
          ref={setRef}
          data-slot="chat-input-field-input"
          data-auto-grow={autoGrow}
          value={value}
          defaultValue={defaultValue}
          rows={rows}
          onInput={(event) => {
            if (autoGrow) growToContent(event.currentTarget);
            onInput?.(event);
          }}
          className={cn('pds-chat-input-field-input', 'font-light')}
          {...props}
        />
        {actions ? (
          <div data-slot="chat-input-field-actions" className="pds-chat-input-field-actions">
            {actions}
          </div>
        ) : null}
      </div>
    );
  },
);
ChatInputField.displayName = 'ChatInputField';

function ChatInput({
  topbar,
  className,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  topbar?: React.ReactNode;
}) {
  const { fieldStyle } = usePdsConfig();
  return (
    <div
      data-slot="chat-input"
      data-topbar={topbar ? '' : undefined}
      data-field-style={fieldStyle}
      className={cn('pds-chat-input', className)}
      {...props}
    >
      {topbar}
      <div data-slot="chat-input-box" className="pds-chat-input-box">
        {children}
      </div>
    </div>
  );
}

export { ChatInput, ChatInputAction, ChatInputActions, ChatInputField, ChatInputTopbar };
