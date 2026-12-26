import * as React from 'react';
import { createPortal } from 'react-dom';

import { Slot } from '../../lib/slot';
import { cn } from '../../lib/utils';
import { useDevicePortal } from '../../hooks/use-mobile';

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

const POPOVER_CLOSE_ANIM_MS = 350;

type PopoverPresenceState = 'open' | 'closed' | 'absent';

function usePopoverPresence(isOpen: boolean): PopoverPresenceState {
  const [state, setState] = React.useState<PopoverPresenceState>(isOpen ? 'open' : 'absent');
  React.useEffect(() => {
    if (isOpen) {
      setState('open');
      return;
    }
    setState((prev) => (prev === 'open' ? 'closed' : prev));
  }, [isOpen]);
  React.useEffect(() => {
    if (state !== 'closed') return;
    const timer = setTimeout(() => setState('absent'), POPOVER_CLOSE_ANIM_MS);
    return () => clearTimeout(timer);
  }, [state]);
  return state;
}

type PopoverContextValue = {
  open: boolean;
  setOpen: (next: boolean | ((prev: boolean) => boolean)) => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  anchorRef: React.RefObject<HTMLElement | null>;
  lastOutsideCloseRef: React.RefObject<number>;
};

const PopoverContext = React.createContext<PopoverContextValue | null>(null);

function usePopoverContext(): PopoverContextValue {
  const context = React.useContext(PopoverContext);
  if (!context) throw new Error('Popover components must be used within a Popover');
  return context;
}

const Popover = ({
  open,
  defaultOpen,
  onOpenChange,
  children,
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
}) => {
  const [isOpen, setOpen] = useControllableState({
    prop: open,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange,
  });
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const anchorRef = React.useRef<HTMLElement | null>(null);
  const lastOutsideCloseRef = React.useRef<number>(0);
  const value = React.useMemo(
    () => ({ open: isOpen, setOpen, triggerRef, anchorRef, lastOutsideCloseRef }),
    [isOpen, setOpen],
  );
  return <PopoverContext.Provider value={value}>{children}</PopoverContext.Provider>;
};

const PopoverTrigger = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement> & { asChild?: boolean; children?: React.ReactNode }
>((props, forwardedRef) => {
  const { asChild, children, onClick, ...triggerProps } = props;
  const { open, setOpen, triggerRef, lastOutsideCloseRef } = usePopoverContext();
  const toggle = () => {
    if (Date.now() - lastOutsideCloseRef.current < 350) return;
    setOpen((prev: boolean) => !prev);
  };
  const handleClick = composeClick(onClick, toggle);
  const composedRef = composeRefs(forwardedRef, triggerRef);
  const ariaProps = {
    'aria-haspopup': 'dialog' as const,
    'aria-expanded': open,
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
PopoverTrigger.displayName = 'PopoverTrigger';

const PopoverAnchor = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement> & { children?: React.ReactNode }
>((props, forwardedRef) => {
  const { children, ...anchorProps } = props;
  const { anchorRef } = usePopoverContext();
  const composedRef = composeRefs(forwardedRef, anchorRef);
  return (
    <span {...anchorProps} ref={composedRef}>
      {children}
    </span>
  );
});
PopoverAnchor.displayName = 'PopoverAnchor';

type PopoverSide = 'top' | 'right' | 'bottom' | 'left';
type PopoverAlign = 'start' | 'center' | 'end';

type PopoverContentProps = React.HTMLAttributes<HTMLDivElement> & {
  side?: PopoverSide;
  align?: PopoverAlign;
  sideOffset?: number;
};

type PopoverGeometry = {
  left: number;
  top: number;
  origin: string;
  triggerWidth: number;
  triggerHeight: number;
};

const PopoverContent = React.forwardRef<HTMLDivElement, PopoverContentProps>(
  (
    {
      className,
      side = 'bottom',
      align = 'center',
      sideOffset = 4,
      style: userStyle,
      children,
      ...contentProps
    },
    forwardedRef,
  ) => {
    const { open, setOpen, triggerRef, anchorRef, lastOutsideCloseRef } = usePopoverContext();
    const portalContainer = useDevicePortal();
    const contentRef = React.useRef<HTMLDivElement | null>(null);
    const [geometry, setGeometry] = React.useState<PopoverGeometry>({
      left: 0,
      top: 0,
      origin: 'center',
      triggerWidth: 0,
      triggerHeight: 0,
    });
    const presence = usePopoverPresence(open);

    React.useLayoutEffect(() => {
      if (!open) return;
      const compute = () => {
        const content = contentRef.current;
        const reference = anchorRef.current ?? triggerRef.current;
        if (!content || !reference) return;
        const refRect = reference.getBoundingClientRect();
        const contentWidth = content.offsetWidth;
        const contentHeight = content.offsetHeight;
        let left = 0;
        let top = 0;
        if (side === 'bottom') {
          top = refRect.bottom + sideOffset;
        } else if (side === 'top') {
          top = refRect.top - contentHeight - sideOffset;
        } else if (side === 'left') {
          left = refRect.left - contentWidth - sideOffset;
        } else {
          left = refRect.right + sideOffset;
        }
        if (side === 'bottom' || side === 'top') {
          if (align === 'start') left = refRect.left;
          else if (align === 'end') left = refRect.right - contentWidth;
          else left = refRect.left + refRect.width / 2 - contentWidth / 2;
        } else {
          if (align === 'start') top = refRect.top;
          else if (align === 'end') top = refRect.bottom - contentHeight;
          else top = refRect.top + refRect.height / 2 - contentHeight / 2;
        }
        const clamp = (value: number) => Math.max(0, Math.min(100, value));
        let origin = 'center';
        if (side === 'bottom' || side === 'top') {
          const x = clamp(((refRect.left + refRect.width / 2 - left) / contentWidth) * 100);
          origin = x + '% ' + (side === 'bottom' ? '0%' : '100%');
        } else {
          const y = clamp(((refRect.top + refRect.height / 2 - top) / contentHeight) * 100);
          origin = (side === 'left' ? '100%' : '0%') + ' ' + y + '%';
        }
        setGeometry({
          left,
          top,
          origin,
          triggerWidth: refRect.width,
          triggerHeight: refRect.height,
        });
      };
      compute();
      window.addEventListener('resize', compute);
      window.addEventListener('scroll', compute, true);
      return () => {
        window.removeEventListener('resize', compute);
        window.removeEventListener('scroll', compute, true);
      };
    }, [side, align, sideOffset, open, triggerRef, anchorRef]);

    React.useEffect(() => {
      if (!open) return;
      const handlePointerDown = (event: PointerEvent) => {
        const target = event.target as Node | null;
        if (!target) return;
        if (contentRef.current?.contains(target)) return;
        if (triggerRef.current?.contains(target)) return;
        if (anchorRef.current?.contains(target)) return;
        lastOutsideCloseRef.current = Date.now();
        setOpen(false);
      };
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') setOpen(false);
      };
      document.addEventListener('pointerdown', handlePointerDown);
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('pointerdown', handlePointerDown);
        document.removeEventListener('keydown', handleKeyDown);
      };
    }, [open, setOpen, triggerRef, anchorRef]);

    if (presence === 'absent') return null;

    const cssVars = {
      '--pds-popover-content-transform-origin': geometry.origin,
      '--pds-popover-content-available-width': String(window.innerWidth) + 'px',
      '--pds-popover-content-available-height': String(window.innerHeight) + 'px',
      '--pds-popover-content-trigger-width': String(geometry.triggerWidth) + 'px',
      '--pds-popover-content-trigger-height': String(geometry.triggerHeight) + 'px',
    } as React.CSSProperties;

    const composedRef = composeRefs(forwardedRef, (node: HTMLDivElement | null) => {
      contentRef.current = node;
    });

    return createPortal(
      <div
        ref={composedRef}
        role="dialog"
        data-state={presence}
        data-side={side}
        className={cn(
          'z-50 w-72 rounded-md border [border-color:var(--pds-container-border-color)] bg-popover p-4 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-[--pds-popover-content-transform-origin]',
          className,
        )}
        style={
          {
            position: 'fixed',
            left: String(geometry.left) + 'px',
            top: String(geometry.top) + 'px',
            ...cssVars,
            ...userStyle,
          } as React.CSSProperties
        }
        {...contentProps}
      >
        {children}
      </div>,
      portalContainer ?? document.body,
    );
  },
);
PopoverContent.displayName = 'PopoverContent';

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };
