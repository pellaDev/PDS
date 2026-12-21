"use client";
import { jsx } from "react/jsx-runtime";
import * as React from "react";
import { Slot } from "../../lib/slot";
import { composeEventHandlers } from "../../lib/roving-focus";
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
const CollapsibleContext = React.createContext(null);
function useCollapsibleContext(componentName) {
  const context = React.useContext(CollapsibleContext);
  if (context === null) {
    throw new Error(`${componentName} must be used within a Collapsible`);
  }
  return context;
}
function getState(open) {
  return open ? "open" : "closed";
}
const Collapsible = React.forwardRef(
  ({ open, defaultOpen, disabled, onOpenChange, children, ...props }, ref) => {
    const [isOpen, setIsOpen] = useControllableState({
      prop: open,
      defaultProp: defaultOpen ?? false,
      onChange: onOpenChange
    });
    const contentId = React.useId();
    const onOpenToggle = React.useCallback(() => setIsOpen((prevOpen) => !prevOpen), [setIsOpen]);
    const contextValue = {
      disabled: disabled ?? false,
      contentId,
      open: isOpen,
      onOpenToggle
    };
    return /* @__PURE__ */ jsx(CollapsibleContext.Provider, { value: contextValue, children: /* @__PURE__ */ jsx(
      "div",
      {
        ref,
        "data-state": getState(isOpen),
        "data-disabled": disabled ? "" : void 0,
        ...props,
        children
      }
    ) });
  }
);
Collapsible.displayName = "Collapsible";
const CollapsibleTrigger = React.forwardRef(
  ({ asChild = false, children, onClick, ...props }, ref) => {
    const context = useCollapsibleContext("CollapsibleTrigger");
    const Comp = asChild ? Slot : "button";
    return /* @__PURE__ */ jsx(
      Comp,
      {
        ref,
        type: "button",
        "aria-controls": context.open ? context.contentId : void 0,
        "aria-expanded": context.open || false,
        "data-state": getState(context.open),
        "data-disabled": context.disabled ? "" : void 0,
        disabled: context.disabled,
        ...props,
        onClick: composeEventHandlers(
          onClick,
          context.onOpenToggle
        ),
        children
      }
    );
  }
);
CollapsibleTrigger.displayName = "CollapsibleTrigger";
const CollapsibleContent = React.forwardRef(
  (props, ref) => {
    const context = useCollapsibleContext("CollapsibleContent");
    return /* @__PURE__ */ jsx(CollapsibleContentImpl, { ...props, ref, present: props.forceMount || context.open });
  }
);
CollapsibleContent.displayName = "CollapsibleContent";
const CollapsibleContentImpl = React.forwardRef(
  ({ present, children, ...props }, ref) => {
    const context = useCollapsibleContext("CollapsibleContent");
    const [isPresent, setIsPresent] = React.useState(present);
    const nodeRef = React.useRef(null);
    const composedRef = React.useCallback(
      (node) => {
        nodeRef.current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref]
    );
    const isOpen = context.open || isPresent;
    const isMountAnimationPreventedRef = React.useRef(isOpen);
    const originalStylesRef = React.useRef(null);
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
          animationName: node.style.animationName
        };
        node.style.transitionDuration = "0s";
        node.style.animationName = "none";
        node.getBoundingClientRect();
        if (!isMountAnimationPreventedRef.current) {
          node.style.transitionDuration = originalStylesRef.current.transitionDuration;
          node.style.animationName = originalStylesRef.current.animationName;
        }
        setIsPresent(present);
      }
    }, [context.open, present]);
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref: composedRef,
        "data-state": getState(context.open),
        "data-disabled": context.disabled ? "" : void 0,
        id: context.contentId,
        hidden: !isOpen,
        ...props,
        children: isOpen && children
      }
    );
  }
);
CollapsibleContentImpl.displayName = "CollapsibleContentImpl";
export {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
};
