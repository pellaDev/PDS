import { jsx } from "react/jsx-runtime";
import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";
import {
  composeEventHandlers,
  RovingFocusProvider,
  useRovingFocusContainer,
  useRovingFocusItem
} from "../../lib/roving-focus";
import "./toggle.css";
const toggleVariants = cva(
  "pds-toggle-btn inline-flex items-center justify-center gap-2 rounded-md [min-height:var(--pds-touch-min)] transition-colors hover-elevate active-elevate-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:size-[var(--dim-mmmm)] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "pds-toggle-btn--ghost"
      },
      size: {
        sm: "h-8 min-w-8 px-2",
        default: "h-10 min-w-10 px-2",
        lg: "h-12 min-w-12 px-3"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);
function useControllableState(props) {
  const { prop, defaultProp, onChange } = props;
  const [uncontrolledProp, setUncontrolledProp] = React.useState(defaultProp);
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
  const isControlled = prop !== void 0;
  const value = isControlled ? prop : uncontrolledProp;
  const setValue = React.useCallback(
    (nextValue) => {
      if (isControlled) {
        const next = typeof nextValue === "function" ? nextValue(prop) : nextValue;
        if (next !== prop) onChangeRef.current?.(next);
      } else {
        setUncontrolledProp(nextValue);
      }
    },
    [isControlled, prop, setUncontrolledProp]
  );
  return [value, setValue];
}
const ToggleGroupContext = React.createContext({
  size: "default",
  variant: "default"
});
const ToggleGroupValueContext = React.createContext(null);
function useToggleGroupValueContext(componentName) {
  const context = React.useContext(ToggleGroupValueContext);
  if (context === null) {
    throw new Error(componentName + " must be used within a Toggle group");
  }
  return context;
}
const ToggleGroupContainer = React.forwardRef((props, ref) => {
  const { role, className, children, dir, ...divProps } = props;
  const containerProps = useRovingFocusContainer();
  return /* @__PURE__ */ jsx("div", { ref, role, className, dir, ...divProps, ...containerProps, children });
});
ToggleGroupContainer.displayName = "ToggleGroupContainer";
const ToggleGroupShell = React.forwardRef((props, ref) => {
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
    children
  } = props;
  const mobileClassName = cn(
    "flex items-center justify-center gap-1 [flex-wrap:var(--pds-row-wrap)] [width:var(--pds-block-width)]",
    className
  );
  return /* @__PURE__ */ jsx(ToggleGroupContext.Provider, { value: { variant, size }, children: /* @__PURE__ */ jsx(ToggleGroupValueContext.Provider, { value: valueContext, children: rovingFocus ? /* @__PURE__ */ jsx(RovingFocusProvider, { options: { orientation, dir, loop }, children: /* @__PURE__ */ jsx(
    ToggleGroupContainer,
    {
      ref,
      role,
      className: mobileClassName,
      dir,
      ...groupProps,
      children
    }
  ) }) : /* @__PURE__ */ jsx("div", { ref, role, className: mobileClassName, dir, ...groupProps, children }) }) });
});
ToggleGroupShell.displayName = "ToggleGroupShell";
const ToggleGroupSingle = React.forwardRef((props, ref) => {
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
  const [value, setValue] = useControllableState({
    prop: valueProp,
    defaultProp: defaultValue ?? "",
    onChange: onValueChange
  });
  const valueContext = {
    type: "single",
    value: value ? [value] : [],
    onItemActivate: setValue,
    onItemDeactivate: React.useCallback(() => setValue(""), [setValue]),
    disabled,
    rovingFocus
  };
  return /* @__PURE__ */ jsx(
    ToggleGroupShell,
    {
      ref,
      role: "radiogroup",
      valueContext,
      variant,
      size,
      className,
      orientation,
      dir,
      loop,
      rovingFocus,
      groupProps,
      children
    }
  );
});
ToggleGroupSingle.displayName = "ToggleGroupSingle";
const ToggleGroupMultiple = React.forwardRef(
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
    const [value, setValue] = useControllableState({
      prop: valueProp,
      defaultProp: defaultValue ?? [],
      onChange: onValueChange
    });
    const handleActivate = React.useCallback(
      (itemValue) => setValue((prev) => [...prev ?? [], itemValue]),
      [setValue]
    );
    const handleDeactivate = React.useCallback(
      (itemValue) => setValue((prev) => (prev ?? []).filter((v) => v !== itemValue)),
      [setValue]
    );
    const valueContext = {
      type: "multiple",
      value,
      onItemActivate: handleActivate,
      onItemDeactivate: handleDeactivate,
      disabled,
      rovingFocus
    };
    return /* @__PURE__ */ jsx(
      ToggleGroupShell,
      {
        ref,
        role: "toolbar",
        valueContext,
        variant,
        size,
        className,
        orientation,
        dir,
        loop,
        rovingFocus,
        groupProps,
        children
      }
    );
  }
);
ToggleGroupMultiple.displayName = "ToggleGroupMultiple";
const ToggleGroupRoot = React.forwardRef((props, ref) => {
  const { type, ...rest } = props;
  if (type === "single") {
    return /* @__PURE__ */ jsx(ToggleGroupSingle, { ref, ...rest });
  }
  return /* @__PURE__ */ jsx(ToggleGroupMultiple, { ref, ...rest });
});
ToggleGroupRoot.displayName = "ToggleGroupRoot";
const ToggleSingleButton = React.forwardRef((props, ref) => {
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
  const [pressed, setPressed] = useControllableState({
    prop: pressedProp,
    defaultProp: defaultPressed ?? false,
    onChange: onPressedChange
  });
  return /* @__PURE__ */ jsx(
    "button",
    {
      ref,
      type: "button",
      "aria-pressed": pressed,
      "data-state": pressed ? "on" : "off",
      "data-disabled": disabled ? "" : void 0,
      className: cn(toggleVariants({ variant, size }), className),
      disabled,
      ...buttonProps,
      onClick: composeEventHandlers(onClick, () => {
        if (!disabled) setPressed(!pressed);
      }),
      children
    }
  );
});
ToggleSingleButton.displayName = "ToggleSingleButton";
const ToggleGroupItem = React.forwardRef((props, ref) => {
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
  const valueContext = useToggleGroupValueContext("ToggleGroupItem");
  const variantContext = React.useContext(ToggleGroupContext);
  const pressed = valueContext.value.includes(value);
  const disabled = valueContext.disabled || itemDisabled;
  const isSingle = valueContext.type === "single";
  const { ref: rovingRef, rovingProps } = useRovingFocusItem(value, {
    focusable: !disabled,
    active: pressed
  });
  const composedRef = React.useCallback(
    (node) => {
      rovingRef(node);
      if (typeof ref === "function") {
        ref(node);
      } else if (ref != null) {
        ref.current = node;
      }
    },
    [ref, rovingRef]
  );
  return /* @__PURE__ */ jsx(
    "button",
    {
      ref: composedRef,
      type: "button",
      "aria-pressed": isSingle ? void 0 : pressed,
      "data-state": pressed ? "on" : "off",
      "data-disabled": disabled ? "" : void 0,
      className: cn(
        toggleVariants({
          variant: variantContext.variant || variant,
          size: variantContext.size || size
        }),
        "[flex:var(--pds-item-grow)_1_auto]",
        className
      ),
      disabled,
      ...isSingle ? { role: "radio", "aria-checked": pressed } : {},
      ...itemProps,
      ...valueContext.rovingFocus ? rovingProps : {},
      onClick: composeEventHandlers(onClick, () => {
        if (disabled) return;
        const nextPressed = !pressed;
        if (nextPressed) valueContext.onItemActivate(value);
        else valueContext.onItemDeactivate(value);
      }),
      children
    }
  );
});
ToggleGroupItem.displayName = "ToggleGroupItem";
const Toggle = React.forwardRef((props, ref) => {
  if (props.asItem) {
    return /* @__PURE__ */ jsx(ToggleGroupItem, { ref, ...props });
  }
  if (props.type) {
    return /* @__PURE__ */ jsx(ToggleGroupRoot, { ref, ...props });
  }
  return /* @__PURE__ */ jsx(
    ToggleSingleButton,
    {
      ref,
      ...props
    }
  );
});
Toggle.displayName = "Toggle";
export {
  Toggle,
  toggleVariants
};
