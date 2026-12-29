"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Icon } from "./icon";
import { cn } from "../../lib/utils";
import {
  RovingFocusProvider,
  useRovingFocusContainer,
  useRovingFocusItem
} from "../../lib/roving-focus";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "./collapsible";
import { Separator } from "./separator";
import "./accordion.css";
function getState(open) {
  return open ? "open" : "closed";
}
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
const AccordionContext = React.createContext(null);
function useAccordionContext(componentName) {
  const context = React.useContext(AccordionContext);
  if (context === null) {
    throw new Error(componentName + " must be used within an Accordion");
  }
  return context;
}
const AccordionValueContext = React.createContext(null);
function useAccordionValueContext(componentName) {
  const context = React.useContext(AccordionValueContext);
  if (context === null) {
    throw new Error(componentName + " must be used within an Accordion");
  }
  return context;
}
const AccordionItemContext = React.createContext(null);
function useAccordionItemContext(componentName) {
  const context = React.useContext(AccordionItemContext);
  if (context === null) {
    throw new Error(componentName + " must be used within an Accordion item");
  }
  return context;
}
const AccordionRoot = React.forwardRef(
  ({ openDirection = "down", disabled, dir, orientation = "vertical", children, ...rootProps }, ref) => {
    const containerProps = useRovingFocusContainer();
    const direction = dir ?? "ltr";
    return /* @__PURE__ */ jsx(
      AccordionContext.Provider,
      {
        value: { disabled: Boolean(disabled), orientation, dir: direction },
        children: /* @__PURE__ */ jsx(
          "div",
          {
            ref,
            "data-open-direction": openDirection,
            "data-orientation": orientation,
            ...rootProps,
            ...containerProps,
            children
          }
        )
      }
    );
  }
);
AccordionRoot.displayName = "AccordionRoot";
const AccordionSingle = React.forwardRef((props, ref) => {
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
  const [value, setValue] = useControllableState({
    prop: valueProp,
    defaultProp: defaultValue ?? "",
    onChange: onValueChange
  });
  const onItemClose = React.useCallback(() => {
    if (collapsible) setValue("");
  }, [collapsible, setValue]);
  const valueContext = {
    value: value ? [value] : [],
    onItemOpen: setValue,
    onItemClose,
    collapsible
  };
  return /* @__PURE__ */ jsx(AccordionValueContext.Provider, { value: valueContext, children: /* @__PURE__ */ jsx(
    AccordionRoot,
    {
      ref,
      openDirection,
      disabled,
      dir,
      orientation,
      ...rootProps,
      children
    }
  ) });
});
AccordionSingle.displayName = "AccordionSingle";
const AccordionMultiple = React.forwardRef((props, ref) => {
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
  const [value, setValue] = useControllableState({
    prop: valueProp,
    defaultProp: defaultValue ?? [],
    onChange: onValueChange
  });
  const handleItemOpen = React.useCallback(
    (itemValue) => {
      setValue((prevValue = []) => [...prevValue, itemValue]);
    },
    [setValue]
  );
  const handleItemClose = React.useCallback(
    (itemValue) => {
      setValue((prevValue = []) => prevValue.filter((v) => v !== itemValue));
    },
    [setValue]
  );
  const valueContext = {
    value,
    onItemOpen: handleItemOpen,
    onItemClose: handleItemClose,
    collapsible: true
  };
  return /* @__PURE__ */ jsx(AccordionValueContext.Provider, { value: valueContext, children: /* @__PURE__ */ jsx(
    AccordionRoot,
    {
      ref,
      openDirection,
      disabled,
      dir,
      orientation,
      ...rootProps,
      children
    }
  ) });
});
AccordionMultiple.displayName = "AccordionMultiple";
const Accordion = React.forwardRef((props, ref) => {
  const orientation = props.orientation ?? "vertical";
  const dir = props.dir ?? "ltr";
  const inner = props.type === "multiple" ? /* @__PURE__ */ jsx(AccordionMultiple, { ...props, ref }) : /* @__PURE__ */ jsx(AccordionSingle, { ...props, ref });
  return /* @__PURE__ */ jsx(RovingFocusProvider, { options: { orientation, dir, loop: true }, children: inner });
});
Accordion.displayName = "Accordion";
const AccordionItem = React.forwardRef(
  ({ value, disabled: itemDisabled, className, children, ...itemProps }, ref) => {
    const accordionContext = useAccordionContext("AccordionItem");
    const valueContext = useAccordionValueContext("AccordionItem");
    const triggerId = React.useId();
    const open = Boolean(value && valueContext.value.includes(value));
    const disabled = accordionContext.disabled || Boolean(itemDisabled);
    return /* @__PURE__ */ jsx(AccordionItemContext.Provider, { value: { value, open, disabled, triggerId }, children: /* @__PURE__ */ jsxs(
      Collapsible,
      {
        ref,
        "data-slot": "accordion-item",
        "data-orientation": accordionContext.orientation,
        className,
        disabled,
        open,
        onOpenChange: (nextOpen) => {
          if (nextOpen) valueContext.onItemOpen(value);
          else valueContext.onItemClose(value);
        },
        ...itemProps,
        children: [
          children,
          /* @__PURE__ */ jsx(Separator, { orientation: "horizontal", "data-slot": "pds-accordion-separator" })
        ]
      }
    ) });
  }
);
AccordionItem.displayName = "AccordionItem";
const AccordionTrigger = React.forwardRef(
  ({ children, className, ...triggerProps }, ref) => {
    const accordionContext = useAccordionContext("AccordionTrigger");
    const itemContext = useAccordionItemContext("AccordionTrigger");
    const valueContext = useAccordionValueContext("AccordionTrigger");
    const { ref: rovingRef, rovingProps } = useRovingFocusItem(itemContext.value, {
      focusable: !itemContext.disabled,
      active: itemContext.open
    });
    const composedRef = React.useCallback(
      (node) => {
        rovingRef(node);
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref, rovingRef]
    );
    return /* @__PURE__ */ jsx(
      "h3",
      {
        "data-slot": "accordion-header",
        "data-orientation": accordionContext.orientation,
        "data-state": getState(itemContext.open),
        "data-disabled": itemContext.disabled ? "" : void 0,
        className: "flex",
        children: /* @__PURE__ */ jsxs(
          CollapsibleTrigger,
          {
            ref: composedRef,
            id: itemContext.triggerId,
            "aria-disabled": itemContext.open && !valueContext.collapsible || void 0,
            "data-orientation": accordionContext.orientation,
            className: cn(
              "flex min-w-0 flex-1 items-center justify-between py-4 text-sm font-medium transition-all hover:underline text-left [min-height:var(--pds-touch-min)] [&[data-state=open]>svg]:rotate-180",
              className
            ),
            ...triggerProps,
            ...rovingProps,
            children: [
              /* @__PURE__ */ jsx("span", { "data-slot": "accordion-title", className: "min-w-0 flex-1 truncate", children }),
              /* @__PURE__ */ jsx(
                Icon,
                {
                  name: "chevron-down",
                  size: "mini",
                  className: "shrink-0 text-muted-foreground transition-transform duration-200"
                }
              )
            ]
          }
        )
      }
    );
  }
);
AccordionTrigger.displayName = "AccordionTrigger";
const AccordionContent = React.forwardRef(
  ({ className, children, ...contentProps }, ref) => {
    const accordionContext = useAccordionContext("AccordionContent");
    const itemContext = useAccordionItemContext("AccordionContent");
    return /* @__PURE__ */ jsx(
      CollapsibleContent,
      {
        ref,
        "data-slot": "accordion-content",
        "data-orientation": accordionContext.orientation,
        role: "region",
        "aria-labelledby": itemContext.triggerId,
        className: "overflow-hidden text-sm data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down",
        ...contentProps,
        children: /* @__PURE__ */ jsx("div", { className: cn("pb-4 pt-0", className), children })
      }
    );
  }
);
AccordionContent.displayName = "AccordionContent";
export {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
};
