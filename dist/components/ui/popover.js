import { jsx } from "react/jsx-runtime";
import * as React from "react";
import { createPortal } from "react-dom";
import { Slot } from "../../lib/slot";
import { cn } from "../../lib/utils";
import { useDevicePortal } from "../../hooks/use-mobile";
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
function composeClick(primary, secondary) {
  return (event) => {
    if (primary && !event.defaultPrevented) primary(event);
    if (secondary && !event.defaultPrevented) secondary();
  };
}
const POPOVER_CLOSE_ANIM_MS = 350;
function usePopoverPresence(isOpen) {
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
    const timer = setTimeout(() => setState("absent"), POPOVER_CLOSE_ANIM_MS);
    return () => clearTimeout(timer);
  }, [state]);
  return state;
}
const PopoverContext = React.createContext(null);
function usePopoverContext() {
  const context = React.useContext(PopoverContext);
  if (!context) throw new Error("Popover components must be used within a Popover");
  return context;
}
const Popover = ({
  open,
  defaultOpen,
  onOpenChange,
  children
}) => {
  const [isOpen, setOpen] = useControllableState({
    prop: open,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange
  });
  const triggerRef = React.useRef(null);
  const anchorRef = React.useRef(null);
  const lastOutsideCloseRef = React.useRef(0);
  const value = React.useMemo(
    () => ({ open: isOpen, setOpen, triggerRef, anchorRef, lastOutsideCloseRef }),
    [isOpen, setOpen]
  );
  return /* @__PURE__ */ jsx(PopoverContext.Provider, { value, children });
};
const PopoverTrigger = React.forwardRef((props, forwardedRef) => {
  const { asChild, children, onClick, ...triggerProps } = props;
  const { open, setOpen, triggerRef, lastOutsideCloseRef } = usePopoverContext();
  const toggle = () => {
    if (Date.now() - lastOutsideCloseRef.current < 350) return;
    setOpen((prev) => !prev);
  };
  const handleClick = composeClick(onClick, toggle);
  const composedRef = composeRefs(forwardedRef, triggerRef);
  const ariaProps = {
    "aria-haspopup": "dialog",
    "aria-expanded": open
  };
  if (asChild) {
    return /* @__PURE__ */ jsx(Slot, { asChild: true, ...triggerProps, ...ariaProps, ref: composedRef, onClick: handleClick, children });
  }
  return /* @__PURE__ */ jsx("button", { type: "button", ...triggerProps, ...ariaProps, ref: composedRef, onClick: handleClick, children });
});
PopoverTrigger.displayName = "PopoverTrigger";
const PopoverAnchor = React.forwardRef((props, forwardedRef) => {
  const { children, ...anchorProps } = props;
  const { anchorRef } = usePopoverContext();
  const composedRef = composeRefs(forwardedRef, anchorRef);
  return /* @__PURE__ */ jsx("span", { ...anchorProps, ref: composedRef, children });
});
PopoverAnchor.displayName = "PopoverAnchor";
const PopoverContent = React.forwardRef(
  ({
    className,
    side = "bottom",
    align = "center",
    sideOffset = 4,
    style: userStyle,
    children,
    ...contentProps
  }, forwardedRef) => {
    const { open, setOpen, triggerRef, anchorRef, lastOutsideCloseRef } = usePopoverContext();
    const portalContainer = useDevicePortal();
    const contentRef = React.useRef(null);
    const [geometry, setGeometry] = React.useState({
      left: 0,
      top: 0,
      origin: "center",
      triggerWidth: 0,
      triggerHeight: 0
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
        setGeometry({
          left,
          top,
          origin,
          triggerWidth: refRect.width,
          triggerHeight: refRect.height
        });
      };
      compute();
      window.addEventListener("resize", compute);
      window.addEventListener("scroll", compute, true);
      return () => {
        window.removeEventListener("resize", compute);
        window.removeEventListener("scroll", compute, true);
      };
    }, [side, align, sideOffset, open, triggerRef, anchorRef]);
    React.useEffect(() => {
      if (!open) return;
      const handlePointerDown = (event) => {
        const target = event.target;
        if (!target) return;
        if (contentRef.current?.contains(target)) return;
        if (triggerRef.current?.contains(target)) return;
        if (anchorRef.current?.contains(target)) return;
        lastOutsideCloseRef.current = Date.now();
        setOpen(false);
      };
      const handleKeyDown = (event) => {
        if (event.key === "Escape") setOpen(false);
      };
      document.addEventListener("pointerdown", handlePointerDown);
      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.removeEventListener("pointerdown", handlePointerDown);
        document.removeEventListener("keydown", handleKeyDown);
      };
    }, [open, setOpen, triggerRef, anchorRef]);
    if (presence === "absent") return null;
    const cssVars = {
      "--pds-popover-content-transform-origin": geometry.origin,
      "--pds-popover-content-available-width": String(window.innerWidth) + "px",
      "--pds-popover-content-available-height": String(window.innerHeight) + "px",
      "--pds-popover-content-trigger-width": String(geometry.triggerWidth) + "px",
      "--pds-popover-content-trigger-height": String(geometry.triggerHeight) + "px"
    };
    const composedRef = composeRefs(forwardedRef, (node) => {
      contentRef.current = node;
    });
    return createPortal(
      /* @__PURE__ */ jsx(
        "div",
        {
          ref: composedRef,
          role: "dialog",
          "data-state": presence,
          "data-side": side,
          className: cn(
            "z-50 w-72 rounded-md border [border-color:var(--pds-container-border-color)] bg-popover p-4 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-[--pds-popover-content-transform-origin]",
            className
          ),
          style: {
            position: "fixed",
            left: String(geometry.left) + "px",
            top: String(geometry.top) + "px",
            ...cssVars,
            ...userStyle
          },
          ...contentProps,
          children
        }
      ),
      portalContainer ?? document.body
    );
  }
);
PopoverContent.displayName = "PopoverContent";
export {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger
};
