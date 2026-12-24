'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';

import { Slot } from './slot';

function useControllableState<T>(props: {
  prop: T | undefined;
  defaultProp: T;
  onChange?: (state: T) => void;
}): [T, (nextValue: T | ((prev: T) => T)) => void] {
  const { prop, defaultProp, onChange } = props;
  const [uncontrolledProp, setUncontrolledProp] = React.useState<T>(defaultProp);
  const prevValueRef = React.useRef(uncontrolledProp);
  const onChangeRef = React.useRef(onChange);
  React.useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  React.useEffect(() => {
    if (prevValueRef.current !== uncontrolledProp) {
      onChangeRef.current?.(uncontrolledProp);
      prevValueRef.current = uncontrolledProp;
    }
  }, [uncontrolledProp]);
  const isControlled = prop !== undefined;
  const value = isControlled ? prop : uncontrolledProp;
  const setValue = React.useCallback(
    (nextValue: T | ((prev: T) => T)) => {
      if (isControlled) {
        const next =
          typeof nextValue === 'function' ? (nextValue as (prev: T) => T)(prop as T) : nextValue;
        if (next !== prop) onChangeRef.current?.(next);
      } else {
        setUncontrolledProp(nextValue);
      }
    },
    [isControlled, prop, setUncontrolledProp],
  );
  return [value, setValue];
}

function composeRefs(...refs: any[]): (node: any) => void {
  return (node: any) => {
    for (const ref of refs) {
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    }
  };
}

function composeClick(
  primary: React.MouseEventHandler | undefined,
  secondary: (() => void) | undefined,
): React.MouseEventHandler {
  return (event) => {
    if (primary && !event.defaultPrevented) primary(event);
    if (secondary && !event.defaultPrevented) secondary();
  };
}

export interface ModalContextValue {
  isOpen: boolean;

  presence: ModalPresenceState;
  open: () => void;
  close: () => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  contentId: string;
  titleId: string;
  descriptionId: string;
  role: 'dialog' | 'alertdialog';
}

const ModalContext = React.createContext<ModalContextValue | null>(null);

export function useModalContext(): ModalContextValue {
  const ctx = React.useContext(ModalContext);
  if (!ctx) throw new Error('useModalContext must be used within a ModalProvider');
  return ctx;
}

export function ModalProvider({
  open,
  defaultOpen,
  onOpenChange,
  role = 'dialog',
  children,
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  role?: 'dialog' | 'alertdialog';
  children?: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useControllableState({
    prop: open,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange,
  });
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const contentId = React.useId();
  const titleId = React.useId();
  const descriptionId = React.useId();
  const openModal = React.useCallback(() => setIsOpen(true), [setIsOpen]);
  const closeModal = React.useCallback(() => setIsOpen(false), [setIsOpen]);

  const presence = useModalPresence(isOpen);
  const value = React.useMemo(
    () => ({
      isOpen,
      presence,
      open: openModal,
      close: closeModal,
      triggerRef,
      contentId,
      titleId,
      descriptionId,
      role,
    }),
    [isOpen, presence, openModal, closeModal, contentId, titleId, descriptionId, role],
  );
  return <ModalContext.Provider value={value}>{children}</ModalContext.Provider>;
}

const MODAL_CLOSE_ANIM_MS = 350;

type ModalPresenceState = 'open' | 'closed' | 'absent';

function useModalPresence(isOpen: boolean): ModalPresenceState {
  const [state, setState] = React.useState<ModalPresenceState>(isOpen ? 'open' : 'absent');
  React.useEffect(() => {
    if (isOpen) {
      setState('open');
      return;
    }

    setState((prev) => (prev === 'open' ? 'closed' : prev));
  }, [isOpen]);
  React.useEffect(() => {
    if (state !== 'closed') return;
    const timer = setTimeout(() => setState('absent'), MODAL_CLOSE_ANIM_MS);
    return () => clearTimeout(timer);
  }, [state]);
  return state;
}

export const ModalTrigger = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement> & { asChild?: boolean; children?: React.ReactNode }
>((props, forwardedRef) => {
  const { asChild, children, onClick, ...triggerProps } = props;
  const { isOpen, open, close, triggerRef, contentId } = useModalContext();
  const toggle = () => {
    if (isOpen) close();
    else open();
  };
  const handleClick = composeClick(onClick, toggle);
  const composedRef = composeRefs(forwardedRef, triggerRef);
  const ariaProps = {
    'aria-haspopup': 'dialog' as const,
    'aria-expanded': isOpen,
    'aria-controls': isOpen ? contentId : undefined,
    'data-state': isOpen ? 'open' : 'closed',
  };
  if (asChild) {
    return (
      <Slot asChild {...triggerProps} {...ariaProps} ref={composedRef} onClick={handleClick}>
        {children}
      </Slot>
    );
  }
  return (
    <button type="button" {...triggerProps} {...ariaProps} ref={composedRef} onClick={handleClick}>
      {children}
    </button>
  );
});
ModalTrigger.displayName = 'ModalTrigger';

export const ModalClose = React.forwardRef<
  HTMLButtonElement,
  React.HTMLAttributes<HTMLButtonElement> & { asChild?: boolean; children?: React.ReactNode }
>((props, forwardedRef) => {
  const { asChild, children, onClick, ...closeProps } = props;
  const { close } = useModalContext();
  const handleClick = composeClick(onClick, close);
  if (asChild) {
    return (
      <Slot asChild {...closeProps} ref={forwardedRef} onClick={handleClick}>
        {children}
      </Slot>
    );
  }
  return (
    <button type="button" {...closeProps} ref={forwardedRef} onClick={handleClick}>
      {children}
    </button>
  );
});
ModalClose.displayName = 'ModalClose';

const PortaledContext = React.createContext(false);

export function useModalPortaled(): boolean {
  return React.useContext(PortaledContext);
}

export function ModalPortal({
  container,
  children,
}: {
  container?: Element | DocumentFragment | null;
  children?: React.ReactNode;
}) {
  const target = container ?? (typeof document !== 'undefined' ? document.body : null);
  if (!target) return null;
  return createPortal(
    <PortaledContext.Provider value={true}>{children}</PortaledContext.Provider>,
    target,
  );
}

export const ModalOverlay = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  (props, forwardedRef) => {
    const { close, presence } = useModalContext();
    if (presence === 'absent') return null;
    return <div data-state={presence} {...props} ref={forwardedRef} onClick={close} />;
  },
);
ModalOverlay.displayName = 'ModalOverlay';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

function getFocusable(root: HTMLElement): HTMLElement[] {
  const nodes = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return nodes.filter((el) => el.offsetParent !== null || el.getClientRects().length > 0);
}

export const ModalContent = React.forwardRef<
  HTMLDivElement,
  React.PropsWithChildren<React.HTMLAttributes<HTMLDivElement>>
>((props, forwardedRef) => {
  const { children, onKeyDown, ...rest } = props;

  const { isOpen, close, triggerRef, contentId, titleId, descriptionId, role, presence } =
    useModalContext();
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const wasOpenRef = React.useRef(false);

  React.useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  React.useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const node = contentRef.current;
      if (node) {
        const focusable = getFocusable(node);
        if (focusable.length > 0) focusable[0].focus();
      }
      return;
    }
    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef.current?.focus();
    }
  }, [isOpen, triggerRef]);

  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDownDoc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKeyDownDoc);
    return () => document.removeEventListener('keydown', onKeyDownDoc);
  }, [isOpen, close]);

  if (presence === 'absent') return null;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== 'Tab') return;
    const node = contentRef.current;
    if (!node) return;
    const focusable = getFocusable(node);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      role={role}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      id={contentId}
      data-state={presence}
      {...rest}
      ref={composeRefs(forwardedRef, contentRef)}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
});
ModalContent.displayName = 'ModalContent';

export const ModalTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>((props, forwardedRef) => {
  const { titleId } = useModalContext();
  return <h2 id={titleId} {...props} ref={forwardedRef} />;
});
ModalTitle.displayName = 'ModalTitle';

export const ModalDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>((props, forwardedRef) => {
  const { descriptionId } = useModalContext();
  return <p id={descriptionId} {...props} ref={forwardedRef} />;
});
ModalDescription.displayName = 'ModalDescription';
