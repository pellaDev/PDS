'use client';
import * as React from 'react';
import { Icon } from './icon';

import { cn } from '../../lib/utils';
import {
  RovingFocusProvider,
  useRovingFocusContainer,
  useRovingFocusItem,
} from '../../lib/roving-focus';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from './collapsible';
import { Separator } from './separator';

import './accordion.css';

function getState(open: boolean): 'open' | 'closed' {
  return open ? 'open' : 'closed';
}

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

interface AccordionContextValue {
  disabled: boolean;
  orientation: 'horizontal' | 'vertical';
  dir: 'ltr' | 'rtl';
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null);

function useAccordionContext(componentName: string): AccordionContextValue {
  const context = React.useContext(AccordionContext);
  if (context === null) {
    throw new Error(componentName + ' must be used within an Accordion');
  }
  return context;
}

interface AccordionValueContextValue {
  value: string[];
  onItemOpen: (value: string) => void;
  onItemClose: (value: string) => void;
  collapsible: boolean;
}

const AccordionValueContext = React.createContext<AccordionValueContextValue | null>(null);

function useAccordionValueContext(componentName: string): AccordionValueContextValue {
  const context = React.useContext(AccordionValueContext);
  if (context === null) {
    throw new Error(componentName + ' must be used within an Accordion');
  }
  return context;
}

interface AccordionItemContextValue {
  value: string;
  open: boolean;
  disabled: boolean;
  triggerId: string;
}

const AccordionItemContext = React.createContext<AccordionItemContextValue | null>(null);

function useAccordionItemContext(componentName: string): AccordionItemContextValue {
  const context = React.useContext(AccordionItemContext);
  if (context === null) {
    throw new Error(componentName + ' must be used within an Accordion item');
  }
  return context;
}

interface AccordionRootProps extends React.ComponentPropsWithoutRef<'div'> {
  openDirection?: 'down' | 'up';
  orientation?: 'horizontal' | 'vertical';
  disabled?: boolean;
  dir?: 'ltr' | 'rtl';
}

interface AccordionSingleProps extends AccordionRootProps {
  type?: 'single';
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  collapsible?: boolean;
}

interface AccordionMultipleProps extends AccordionRootProps {
  type: 'multiple';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

type AccordionProps = AccordionSingleProps | AccordionMultipleProps;

interface AccordionItemProps extends React.ComponentPropsWithoutRef<'div'> {
  value: string;
  disabled?: boolean;
}

interface AccordionTriggerProps extends React.ComponentPropsWithoutRef<'button'> {}

interface AccordionContentProps extends React.ComponentPropsWithoutRef<'div'> {
  forceMount?: true;
}

const AccordionRoot = React.forwardRef<HTMLDivElement, AccordionRootProps>(
  (
    { openDirection = 'down', disabled, dir, orientation = 'vertical', children, ...rootProps },
    ref,
  ) => {
    const containerProps = useRovingFocusContainer();
    const direction = dir ?? 'ltr';
    return (
      <AccordionContext.Provider
        value={{ disabled: Boolean(disabled), orientation, dir: direction }}
      >
        <div
          ref={ref}
          data-open-direction={openDirection}
          data-orientation={orientation}
          {...rootProps}
          {...containerProps}
        >
          {children}
        </div>
      </AccordionContext.Provider>
    );
  },
);
AccordionRoot.displayName = 'AccordionRoot';

const AccordionSingle = React.forwardRef<HTMLDivElement, AccordionSingleProps>((props, ref) => {
  const {
    value: valueProp,
    defaultValue,
    onValueChange,
    collapsible = false,
    disabled,
    dir,
    orientation,
    openDirection,
    children,
    ...rootProps
  } = props;
  const [value, setValue] = useControllableState<string>({
    prop: valueProp,
    defaultProp: defaultValue ?? '',
    onChange: onValueChange,
  });
  const onItemClose = React.useCallback(() => {
    if (collapsible) setValue('');
  }, [collapsible, setValue]);
  const valueContext: AccordionValueContextValue = {
    value: value ? [value] : [],
    onItemOpen: setValue,
    onItemClose,
    collapsible,
  };
  return (
    <AccordionValueContext.Provider value={valueContext}>
      <AccordionRoot
        ref={ref}
        openDirection={openDirection}
        disabled={disabled}
        dir={dir}
        orientation={orientation}
        {...rootProps}
      >
        {children}
      </AccordionRoot>
    </AccordionValueContext.Provider>
  );
});
AccordionSingle.displayName = 'AccordionSingle';

const AccordionMultiple = React.forwardRef<HTMLDivElement, AccordionMultipleProps>((props, ref) => {
  const {
    value: valueProp,
    defaultValue,
    onValueChange,
    disabled,
    dir,
    orientation,
    openDirection,
    children,
    ...rootProps
  } = props;
  const [value, setValue] = useControllableState<string[]>({
    prop: valueProp,
    defaultProp: defaultValue ?? [],
    onChange: onValueChange,
  });
  const handleItemOpen = React.useCallback(
    (itemValue: string) => {
      setValue((prevValue = []) => [...prevValue, itemValue]);
    },
    [setValue],
  );
  const handleItemClose = React.useCallback(
    (itemValue: string) => {
      setValue((prevValue = []) => prevValue.filter((v) => v !== itemValue));
    },
    [setValue],
  );
  const valueContext: AccordionValueContextValue = {
    value,
    onItemOpen: handleItemOpen,
    onItemClose: handleItemClose,
    collapsible: true,
  };
  return (
    <AccordionValueContext.Provider value={valueContext}>
      <AccordionRoot
        ref={ref}
        openDirection={openDirection}
        disabled={disabled}
        dir={dir}
        orientation={orientation}
        {...rootProps}
      >
        {children}
      </AccordionRoot>
    </AccordionValueContext.Provider>
  );
});
AccordionMultiple.displayName = 'AccordionMultiple';

const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>((props, ref) => {
  const orientation = props.orientation ?? 'vertical';
  const dir = props.dir ?? 'ltr';
  const inner =
    props.type === 'multiple' ? (
      <AccordionMultiple {...props} ref={ref} />
    ) : (
      <AccordionSingle {...props} ref={ref} />
    );
  return (
    <RovingFocusProvider options={{ orientation, dir, loop: true }}>{inner}</RovingFocusProvider>
  );
});
Accordion.displayName = 'Accordion';

const AccordionItem = React.forwardRef<HTMLDivElement, AccordionItemProps>(
  ({ value, disabled: itemDisabled, className, children, ...itemProps }, ref) => {
    const accordionContext = useAccordionContext('AccordionItem');
    const valueContext = useAccordionValueContext('AccordionItem');
    const triggerId = React.useId();
    const open = Boolean(value && valueContext.value.includes(value));
    const disabled = accordionContext.disabled || Boolean(itemDisabled);
    return (
      <AccordionItemContext.Provider value={{ value, open, disabled, triggerId }}>
        <Collapsible
          ref={ref}
          data-slot="accordion-item"
          data-orientation={accordionContext.orientation}
          className={className}
          disabled={disabled}
          open={open}
          onOpenChange={(nextOpen) => {
            if (nextOpen) valueContext.onItemOpen(value);
            else valueContext.onItemClose(value);
          }}
          {...itemProps}
        >
          {children}
          <Separator orientation="horizontal" data-slot="pds-accordion-separator" />
        </Collapsible>
      </AccordionItemContext.Provider>
    );
  },
);
AccordionItem.displayName = 'AccordionItem';

const AccordionTrigger = React.forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  ({ children, className, ...triggerProps }, ref) => {
    const accordionContext = useAccordionContext('AccordionTrigger');
    const itemContext = useAccordionItemContext('AccordionTrigger');
    const valueContext = useAccordionValueContext('AccordionTrigger');
    const { ref: rovingRef, rovingProps } = useRovingFocusItem(itemContext.value, {
      focusable: !itemContext.disabled,
      active: itemContext.open,
    });
    const composedRef = React.useCallback(
      (node: HTMLButtonElement | null) => {
        rovingRef(node);
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref, rovingRef],
    );
    return (
      <h3
        data-slot="accordion-header"
        data-orientation={accordionContext.orientation}
        data-state={getState(itemContext.open)}
        data-disabled={itemContext.disabled ? '' : undefined}
        className="flex"
      >
        <CollapsibleTrigger
          ref={composedRef}
          id={itemContext.triggerId}
          aria-disabled={(itemContext.open && !valueContext.collapsible) || undefined}
          data-orientation={accordionContext.orientation}
          className={cn(
            'flex min-w-0 flex-1 items-center justify-between py-4 text-sm font-medium transition-all hover:underline text-left [min-height:var(--pds-touch-min)] [&[data-state=open]>svg]:rotate-180',
            className,
          )}
          {...triggerProps}
          {...rovingProps}
        >
          {}
          <span data-slot="accordion-title" className="min-w-0 flex-1 truncate">
            {children}
          </span>
          <Icon
            name="chevron-down"
            size="mini"
            className="shrink-0 text-muted-foreground transition-transform duration-200"
          />
        </CollapsibleTrigger>
      </h3>
    );
  },
);
AccordionTrigger.displayName = 'AccordionTrigger';

const AccordionContent = React.forwardRef<HTMLDivElement, AccordionContentProps>(
  ({ className, children, ...contentProps }, ref) => {
    const accordionContext = useAccordionContext('AccordionContent');
    const itemContext = useAccordionItemContext('AccordionContent');
    return (
      <CollapsibleContent
        ref={ref}
        data-slot="accordion-content"
        data-orientation={accordionContext.orientation}
        role="region"
        aria-labelledby={itemContext.triggerId}
        className="overflow-hidden text-sm data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
        {...contentProps}
      >
        <div className={cn('pb-4 pt-0', className)}>{children}</div>
      </CollapsibleContent>
    );
  },
);
AccordionContent.displayName = 'AccordionContent';

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
