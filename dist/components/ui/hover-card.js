import { jsx } from "react/jsx-runtime";
import * as React from "react";
import { Slot } from "../../lib/slot";
import { cn } from "../../lib/utils";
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
function composeRefs(...refs) {
  return (node) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }
  };
}
const HOVER_CARD_CLOSE_ANIM_MS = 350;
function useHoverCardPresence(isOpen) {
  const [state, setState] = React.useState(isOpen ? "open" : "absent");
  React.useEffect(() => {
    if (isOpen) {
      setState("open");
      return;
    }
    setState((prev) => prev === "open" ? "closed" : prev);
  }, [isOpen]);
  React.useEffect(() => {
    if (state !== "closed") return;
    const timer = setTimeout(() => setState("absent"), HOVER_CARD_CLOSE_ANIM_MS);
    return () => clearTimeout(timer);
  }, [state]);
  return state;
}
const HoverCardContext = React.createContext(null);
function useHoverCardContext() {
  const context = React.useContext(HoverCardContext);
  if (!context) throw new Error("HoverCard components must be used within a HoverCard");
  return context;
}
const HoverCard = ({
  open,
  defaultOpen,
  onOpenChange,
  openDelay = 700,
  closeDelay = 300,
  children
}) => {
  const [isOpen, setOpen] = useControllableState({
    prop: open,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange
  });
  const triggerRef = React.useRef(null);
  const openTimerRef = React.useRef(null);
  const closeTimerRef = React.useRef(null);
  const scheduleOpen = React.useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    openTimerRef.current = setTimeout(() => setOpen(true), openDelay);
  }, [openDelay, setOpen]);
  const scheduleClose = React.useCallback(() => {
    if (openTimerRef.current !== null) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    closeTimerRef.current = setTimeout(() => setOpen(false), closeDelay);
  }, [closeDelay, setOpen]);
  const cancelClose = React.useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);
  React.useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) clearTimeout(openTimerRef.current);
      if (closeTimerRef.current !== null) clearTimeout(closeTimerRef.current);
    };
  }, []);
  const value = React.useMemo(
    () => ({ open: isOpen, scheduleOpen, scheduleClose, cancelClose, triggerRef }),
    [isOpen, scheduleOpen, scheduleClose, cancelClose]
  );
  return /* @__PURE__ */ jsx(HoverCardContext.Provider, { value, children });
};
const HoverCardTrigger = React.forwardRef((props, forwardedRef) => {
  const { asChild, children, onPointerEnter, onPointerLeave, ...triggerProps } = props;
  const { open, scheduleOpen, scheduleClose, triggerRef } = useHoverCardContext();
  const handlePointerEnter = (event) => {
    if (onPointerEnter && !event.defaultPrevented) onPointerEnter(event);
    if (!event.defaultPrevented) scheduleOpen();
  };
  const handlePointerLeave = (event) => {
    if (onPointerLeave && !event.defaultPrevented) onPointerLeave(event);
    if (!event.defaultPrevented) scheduleClose();
  };
  const composedRef = composeRefs(forwardedRef, triggerRef);
  const stateProps = { "data-state": open ? "open" : "closed" };
  if (asChild) {
    return /* @__PURE__ */ jsx(
      Slot,
      {
        asChild: true,
        ...triggerProps,
        ...stateProps,
        ref: composedRef,
        onPointerEnter: handlePointerEnter,
        onPointerLeave: handlePointerLeave,
        children
      }
    );
  }
  return /* @__PURE__ */ jsx(
    "span",
    {
      ...triggerProps,
      ...stateProps,
      ref: composedRef,
      onPointerEnter: handlePointerEnter,
      onPointerLeave: handlePointerLeave,
      children
    }
  );
});
HoverCardTrigger.displayName = "HoverCardTrigger";
const HoverCardContent = React.forwardRef(
  ({
    className,
    side = "bottom",
    align = "center",
    sideOffset = 4,
    style: userStyle,
    children,
    ...contentProps
  }, forwardedRef) => {
    const { open, scheduleClose, cancelClose, triggerRef } = useHoverCardContext();
    const contentRef = React.useRef(null);
    const [geometry, setGeometry] = React.useState({
      left: 0,
      top: 0,
      origin: "center"
    });
    const presence = useHoverCardPresence(open);
    React.useLayoutEffect(() => {
      if (!open) return;
      const compute = () => {
        const content = contentRef.current;
        const reference = triggerRef.current;
        if (!content || !reference) return;
        const refRect = reference.getBoundingClientRect();
        const contentWidth = content.offsetWidth;
        const contentHeight = content.offsetHeight;
        let left = 0;
        let top = 0;
        if (side === "bottom") {
          top = refRect.bottom + sideOffset;
        } else if (side === "top") {
          top = refRect.top - contentHeight - sideOffset;
        } else if (side === "left") {
          left = refRect.left - contentWidth - sideOffset;
        } else {
          left = refRect.right + sideOffset;
        }
        if (side === "bottom" || side === "top") {
          if (align === "start") left = refRect.left;
          else if (align === "end") left = refRect.right - contentWidth;
          else left = refRect.left + refRect.width / 2 - contentWidth / 2;
        } else {
          if (align === "start") top = refRect.top;
          else if (align === "end") top = refRect.bottom - contentHeight;
          else top = refRect.top + refRect.height / 2 - contentHeight / 2;
        }
        const clamp = (value) => Math.max(0, Math.min(100, value));
        let origin = "center";
        if (side === "bottom" || side === "top") {
          const x = clamp((refRect.left + refRect.width / 2 - left) / contentWidth * 100);
          origin = x + "% " + (side === "bottom" ? "0%" : "100%");
        } else {
          const y = clamp((refRect.top + refRect.height / 2 - top) / contentHeight * 100);
          origin = (side === "left" ? "100%" : "0%") + " " + y + "%";
        }
        setGeometry({ left, top, origin });
      };
      compute();
      window.addEventListener("resize", compute);
      window.addEventListener("scroll", compute, true);
      return () => {
        window.removeEventListener("resize", compute);
        window.removeEventListener("scroll", compute, true);
      };
    }, [side, align, sideOffset, open, triggerRef]);
    if (presence === "absent") return null;
    const cssVars = {
      "--radix-hover-card-content-transform-origin": geometry.origin,
      "--radix-hover-card-content-available-width": String(window.innerWidth) + "px",
      "--radix-hover-card-content-available-height": String(window.innerHeight) + "px"
    };
    const composedRef = composeRefs(forwardedRef, (node) => {
      contentRef.current = node;
    });
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref: composedRef,
        "data-state": presence,
        "data-side": side,
        className: cn(
          "z-50 w-64 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-[--radix-hover-card-content-transform-origin]",
          className
        ),
        style: {
          position: "fixed",
          left: String(geometry.left) + "px",
          top: String(geometry.top) + "px",
          ...cssVars,
          ...userStyle
        },
        onPointerEnter: cancelClose,
        onPointerLeave: scheduleClose,
        ...contentProps,
        children
      }
    );
  }
);
HoverCardContent.displayName = "HoverCardContent";
export {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger
};
