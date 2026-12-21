import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../../lib/utils';
import {
  composeEventHandlers,
  RovingFocusProvider,
  useRovingFocusContainer,
  useRovingFocusItem,
} from '../../lib/roving-focus';
import './toggle.css';

const toggleVariants = cva(
  'pds-toggle-btn inline-flex items-center justify-center gap-2 rounded-md [min-height:var(--pds-touch-min)] transition-colors hover-elevate active-elevate-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:size-[var(--dim-mmmm)] [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'pds-toggle-btn--ghost',
      },
      size: {
        sm: 'h-8 min-w-8 px-2',
        default: 'h-10 min-w-10 px-2',
        lg: 'h-12 min-w-12 px-3',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

type ToggleVariants = VariantProps<typeof toggleVariants>;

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

interface SingleToggleProps extends React.ComponentPropsWithoutRef<'button'>, ToggleVariants {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  type?: undefined;
  asItem?: undefined;
}

interface ToggleGroupBaseProps extends React.ComponentPropsWithoutRef<'div'>, ToggleVariants {
  disabled?: boolean;
  rovingFocus?: boolean;
  orientation?: 'horizontal' | 'vertical';
  loop?: boolean;
  dir?: 'ltr' | 'rtl';
  asItem?: undefined;
}

interface ToggleGroupSingleProps extends ToggleGroupBaseProps {
  type: 'single';
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

interface ToggleGroupMultipleProps extends ToggleGroupBaseProps {
  type: 'multiple';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

interface ToggleItemProps extends React.ComponentPropsWithoutRef<'button'>, ToggleVariants {
  value: string;
  disabled?: boolean;
  asItem: true;
  type?: undefined;
}

type GroupToggleProps = ToggleGroupSingleProps | ToggleGroupMultipleProps;
type ToggleProps = SingleToggleProps | GroupToggleProps | ToggleItemProps;

const ToggleGroupContext = React.createContext<ToggleVariants>({
  size: 'default',
  variant: 'default',
});

interface ToggleGroupValueContextValue {
  type: 'single' | 'multiple';
  value: string[];
  onItemActivate: (value: string) => void;
  onItemDeactivate: (value: string) => void;
  disabled: boolean;
  rovingFocus: boolean;
}

const ToggleGroupValueContext = React.createContext<ToggleGroupValueContextValue | null>(null);

function useToggleGroupValueContext(componentName: string): ToggleGroupValueContextValue {
  const context = React.useContext(ToggleGroupValueContext);
  if (context === null) {
    throw new Error(componentName + ' must be used within a Toggle group');
  }
  return context;
}

const ToggleGroupContainer = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<'div'>
>((props, ref) => {
  const { role, className, children, dir, ...divProps } = props;
  const containerProps = useRovingFocusContainer();
  return (
    <div ref={ref} role={role} className={className} dir={dir} {...divProps} {...containerProps}>
      {children}
    </div>
  );
});
ToggleGroupContainer.displayName = 'ToggleGroupContainer';

const ToggleGroupShell = React.forwardRef<
  HTMLDivElement,
  {
    role: 'radiogroup' | 'toolbar';
    valueContext: ToggleGroupValueContextValue;
    variant?: ToggleVariants['variant'];
    size?: ToggleVariants['size'];
    className?: string;
    orientation?: 'horizontal' | 'vertical';
    dir?: 'ltr' | 'rtl';
    loop?: boolean;
    rovingFocus: boolean;
    groupProps: React.ComponentPropsWithoutRef<'div'>;
    children?: React.ReactNode;
  }
>((props, ref) => {
  const {
    role,
    valueContext,
    variant,
    size,
    className,
    orientation,
    dir,
    loop,
    rovingFocus,
    groupProps,
    children,
  } = props;
  const mobileClassName = cn(
    'flex items-center justify-center gap-1 [flex-wrap:var(--pds-row-wrap)] [width:var(--pds-block-width)]',
    className,
  );
  return (
    <ToggleGroupContext.Provider value={{ variant, size }}>
      <ToggleGroupValueContext.Provider value={valueContext}>
        {rovingFocus ? (
          <RovingFocusProvider options={{ orientation, dir, loop }}>
            <ToggleGroupContainer
              ref={ref}
              role={role}
              className={mobileClassName}
              dir={dir}
              {...groupProps}
            >
              {children}
            </ToggleGroupContainer>
          </RovingFocusProvider>
        ) : (
          <div ref={ref} role={role} className={mobileClassName} dir={dir} {...groupProps}>
            {children}
          </div>
        )}
      </ToggleGroupValueContext.Provider>
    </ToggleGroupContext.Provider>
  );
});
ToggleGroupShell.displayName = 'ToggleGroupShell';

const ToggleGroupSingle = React.forwardRef<HTMLDivElement, ToggleGroupSingleProps>((props, ref) => {
  const {
    value: valueProp,
    defaultValue,
    onValueChange,
    disabled = false,
    rovingFocus = true,
    orientation,
    dir,
    loop = true,
    className,
    variant,
    size,
    children,
    asItem,
    ...groupProps
  } = props;
  const [value, setValue] = useControllableState<string>({
    prop: valueProp,
    defaultProp: defaultValue ?? '',
    onChange: onValueChange,
  });
  const valueContext: ToggleGroupValueContextValue = {
    type: 'single',
    value: value ? [value] : [],
    onItemActivate: setValue,
    onItemDeactivate: React.useCallback(() => setValue(''), [setValue]),
    disabled,
    rovingFocus,
  };
  return (
    <ToggleGroupShell
      ref={ref}
      role="radiogroup"
      valueContext={valueContext}
      variant={variant}
      size={size}
      className={className}
      orientation={orientation}
      dir={dir}
      loop={loop}
      rovingFocus={rovingFocus}
      groupProps={groupProps}
    >
      {children}
    </ToggleGroupShell>
  );
});
ToggleGroupSingle.displayName = 'ToggleGroupSingle';

const ToggleGroupMultiple = React.forwardRef<HTMLDivElement, ToggleGroupMultipleProps>(
  (props, ref) => {
    const {
      value: valueProp,
      defaultValue,
      onValueChange,
      disabled = false,
      rovingFocus = true,
      orientation,
      dir,
      loop = true,
      className,
      variant,
      size,
      children,
      asItem,
      ...groupProps
    } = props;
    const [value, setValue] = useControllableState<string[]>({
      prop: valueProp,
      defaultProp: defaultValue ?? [],
      onChange: onValueChange,
    });
    const handleActivate = React.useCallback(
      (itemValue: string) => setValue((prev) => [...(prev ?? []), itemValue]),
      [setValue],
    );
    const handleDeactivate = React.useCallback(
      (itemValue: string) => setValue((prev) => (prev ?? []).filter((v) => v !== itemValue)),
      [setValue],
    );
    const valueContext: ToggleGroupValueContextValue = {
      type: 'multiple',
      value,
      onItemActivate: handleActivate,
      onItemDeactivate: handleDeactivate,
      disabled,
      rovingFocus,
    };
    return (
      <ToggleGroupShell
        ref={ref}
        role="toolbar"
        valueContext={valueContext}
        variant={variant}
        size={size}
        className={className}
        orientation={orientation}
        dir={dir}
        loop={loop}
        rovingFocus={rovingFocus}
        groupProps={groupProps}
      >
        {children}
      </ToggleGroupShell>
    );
  },
);
ToggleGroupMultiple.displayName = 'ToggleGroupMultiple';

const ToggleGroupRoot = React.forwardRef<HTMLDivElement, GroupToggleProps>((props, ref) => {
  const { type, ...rest } = props;
  if (type === 'single') {
    return <ToggleGroupSingle ref={ref} {...(rest as ToggleGroupSingleProps)} />;
  }
  return <ToggleGroupMultiple ref={ref} {...(rest as ToggleGroupMultipleProps)} />;
});
ToggleGroupRoot.displayName = 'ToggleGroupRoot';

const ToggleSingleButton = React.forwardRef<HTMLButtonElement, SingleToggleProps>((props, ref) => {
  const {
    pressed: pressedProp,
    defaultPressed,
    onPressedChange,
    className,
    variant,
    size,
    disabled,
    onClick,
    children,
    type,
    asItem,
    ...buttonProps
  } = props;
  const [pressed, setPressed] = useControllableState<boolean>({
    prop: pressedProp,
    defaultProp: defaultPressed ?? false,
    onChange: onPressedChange,
  });
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={pressed}
      data-state={pressed ? 'on' : 'off'}
      data-disabled={disabled ? '' : undefined}
      className={cn(toggleVariants({ variant, size }), className)}
      disabled={disabled}
      {...buttonProps}
      onClick={composeEventHandlers<React.MouseEvent<HTMLButtonElement>>(onClick, () => {
        if (!disabled) setPressed(!pressed);
      })}
    >
      {children}
    </button>
  );
});
ToggleSingleButton.displayName = 'ToggleSingleButton';

const ToggleGroupItem = React.forwardRef<HTMLButtonElement, ToggleItemProps>((props, ref) => {
  const {
    value,
    disabled: itemDisabled,
    className,
    variant,
    size,
    onClick,
    children,
    type,
    asItem,
    ...itemProps
  } = props;
  const valueContext = useToggleGroupValueContext('ToggleGroupItem');
  const variantContext = React.useContext(ToggleGroupContext);
  const pressed = valueContext.value.includes(value);
  const disabled = valueContext.disabled || itemDisabled;
  const isSingle = valueContext.type === 'single';
  const { ref: rovingRef, rovingProps } = useRovingFocusItem(value, {
    focusable: !disabled,
    active: pressed,
  });
  const composedRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      rovingRef(node);
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref != null) {
        (ref as { current: HTMLButtonElement | null }).current = node;
      }
    },
    [ref, rovingRef],
  );
  return (
    <button
      ref={composedRef}
      type="button"
      aria-pressed={isSingle ? undefined : pressed}
      data-state={pressed ? 'on' : 'off'}
      data-disabled={disabled ? '' : undefined}
      className={cn(
        toggleVariants({
          variant: variantContext.variant || variant,
          size: variantContext.size || size,
        }),

        '[flex:var(--pds-item-grow)_1_auto]',
        className,
      )}
      disabled={disabled}
      {...(isSingle ? { role: 'radio', 'aria-checked': pressed } : {})}
      {...itemProps}
      {...(valueContext.rovingFocus ? rovingProps : {})}
      onClick={composeEventHandlers<React.MouseEvent<HTMLButtonElement>>(onClick, () => {
        if (disabled) return;
        const nextPressed = !pressed;
        if (nextPressed) valueContext.onItemActivate(value);
        else valueContext.onItemDeactivate(value);
      })}
    >
      {children}
    </button>
  );
});
ToggleGroupItem.displayName = 'ToggleGroupItem';

const Toggle = React.forwardRef<HTMLElement, ToggleProps>((props, ref) => {
  if ((props as ToggleItemProps).asItem) {
    return (
      <ToggleGroupItem ref={ref as React.Ref<HTMLButtonElement>} {...(props as ToggleItemProps)} />
    );
  }
  if ((props as GroupToggleProps).type) {
    return (
      <ToggleGroupRoot ref={ref as React.Ref<HTMLDivElement>} {...(props as GroupToggleProps)} />
    );
  }
  return (
    <ToggleSingleButton
      ref={ref as React.Ref<HTMLButtonElement>}
      {...(props as SingleToggleProps)}
    />
  );
});
Toggle.displayName = 'Toggle';

export { Toggle, toggleVariants };
