'use client';

import * as React from 'react';
import { Slot } from '../../lib/slot';
import { composeEventHandlers } from '../../lib/roving-focus';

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

interface CollapsibleContextValue {
  disabled: boolean;
  contentId: string;
  open: boolean;
  onOpenToggle: () => void;
}

const CollapsibleContext = React.createContext<CollapsibleContextValue | null>(null);

function useCollapsibleContext(componentName: string): CollapsibleContextValue {
  const context = React.useContext(CollapsibleContext);
  if (context === null) {
    throw new Error(`${componentName} must be used within a Collapsible`);
  }
  return context;
}

function getState(open: boolean): 'open' | 'closed' {
  return open ? 'open' : 'closed';
}

interface CollapsibleProps extends React.ComponentPropsWithoutRef<'div'> {
  defaultOpen?: boolean;
  open?: boolean;
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const Collapsible = React.forwardRef<HTMLDivElement, CollapsibleProps>(
  ({ open, defaultOpen, disabled, onOpenChange, children, ...props }, ref) => {
    const [isOpen, setIsOpen] = useControllableState<boolean>({
      prop: open,
      defaultProp: defaultOpen ?? false,
      onChange: onOpenChange,
    });
    const contentId = React.useId();
    const onOpenToggle = React.useCallback(() => setIsOpen((prevOpen) => !prevOpen), [setIsOpen]);
    const contextValue: CollapsibleContextValue = {
      disabled: disabled ?? false,
      contentId,
      open: isOpen,
      onOpenToggle,
    };
    return (
      <CollapsibleContext.Provider value={contextValue}>
        <div
          ref={ref}
          data-state={getState(isOpen)}
          data-disabled={disabled ? '' : undefined}
          {...props}
        >
          {children}
        </div>
      </CollapsibleContext.Provider>
    );
  },
);
Collapsible.displayName = 'Collapsible';

interface CollapsibleTriggerProps extends React.ComponentPropsWithoutRef<'button'> {
  asChild?: boolean;
}

const CollapsibleTrigger = React.forwardRef<HTMLButtonElement, CollapsibleTriggerProps>(
  ({ asChild = false, children, onClick, ...props }, ref) => {
    const context = useCollapsibleContext('CollapsibleTrigger');
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        type="button"
        aria-controls={context.open ? context.contentId : undefined}
        aria-expanded={context.open || false}
        data-state={getState(context.open)}
        data-disabled={context.disabled ? '' : undefined}
        disabled={context.disabled}
        {...props}
        onClick={composeEventHandlers<React.MouseEvent<HTMLButtonElement>>(
          onClick,
          context.onOpenToggle,
        )}
      >
        {children}
      </Comp>
    );
  },
);
CollapsibleTrigger.displayName = 'CollapsibleTrigger';

interface CollapsibleContentProps extends React.ComponentPropsWithoutRef<'div'> {
  forceMount?: true;
}

const CollapsibleContent = React.forwardRef<HTMLDivElement, CollapsibleContentProps>(
  (props, ref) => {
    const context = useCollapsibleContext('CollapsibleContent');

    return (
      <CollapsibleContentImpl {...props} ref={ref} present={props.forceMount || context.open} />
    );
  },
);
CollapsibleContent.displayName = 'CollapsibleContent';

interface CollapsibleContentImplProps extends React.ComponentPropsWithoutRef<'div'> {
  present: boolean;
}

const CollapsibleContentImpl = React.forwardRef<HTMLDivElement, CollapsibleContentImplProps>(
  ({ present, children, ...props }, ref) => {
    const context = useCollapsibleContext('CollapsibleContent');
    const [isPresent, setIsPresent] = React.useState(present);
    const nodeRef = React.useRef<HTMLDivElement | null>(null);
    const composedRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        nodeRef.current = node;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref],
    );
    const isOpen = context.open || isPresent;

    const isMountAnimationPreventedRef = React.useRef(isOpen);
    const originalStylesRef = React.useRef<{
      transitionDuration: string;
      animationName: string;
    } | null>(null);

    React.useEffect(() => {
      const rAF = requestAnimationFrame(() => {
        isMountAnimationPreventedRef.current = false;
      });
      return () => cancelAnimationFrame(rAF);
    }, []);

    React.useLayoutEffect(() => {
      const node = nodeRef.current;
      if (node) {
        originalStylesRef.current = originalStylesRef.current ?? {
          transitionDuration: node.style.transitionDuration,
          animationName: node.style.animationName,
        };

        node.style.transitionDuration = '0s';
        node.style.animationName = 'none';
        node.getBoundingClientRect();
        if (!isMountAnimationPreventedRef.current) {
          node.style.transitionDuration = originalStylesRef.current.transitionDuration;
          node.style.animationName = originalStylesRef.current.animationName;
        }
        setIsPresent(present);
      }
    }, [context.open, present]);

    return (
      <div
        ref={composedRef}
        data-state={getState(context.open)}
        data-disabled={context.disabled ? '' : undefined}
        id={context.contentId}
        hidden={!isOpen}
        {...props}
      >
        {isOpen && children}
      </div>
    );
  },
);
CollapsibleContentImpl.displayName = 'CollapsibleContentImpl';

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
