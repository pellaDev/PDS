import { jsx } from "react/jsx-runtime";
import * as React from "react";
import { cva } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";
import "./toast.css";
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
const TOAST_CLOSE_ANIM_MS = 350;
function useToastPresence(isOpen) {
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
    const timer = setTimeout(() => setState("absent"), TOAST_CLOSE_ANIM_MS);
    return () => clearTimeout(timer);
  }, [state]);
  return state;
}
const ToastConfigContext = React.createContext({
  duration: 5e3,
  swipeDirection: "right",
  swipeThreshold: 50,
  label: "Notification"
});
function useToastConfig() {
  return React.useContext(ToastConfigContext);
}
const ToastProvider = ({
  duration = 5e3,
  swipeDirection = "right",
  swipeThreshold = 50,
  label = "Notification",
  children
}) => {
  const config = React.useMemo(
    () => ({ duration, swipeDirection, swipeThreshold, label }),
    [duration, swipeDirection, swipeThreshold, label]
  );
  return /* @__PURE__ */ jsx(ToastConfigContext.Provider, { value: config, children });
};
ToastProvider.displayName = "ToastProvider";
const ToastItemContext = React.createContext(null);
function useToastItem() {
  const ctx = React.useContext(ToastItemContext);
  if (!ctx) throw new Error("useToastItem must be used within a Toast");
  return ctx;
}
const ToastViewport = React.forwardRef(
  ({ className, ...props }, ref) => {
    const { label } = useToastConfig();
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref,
        "data-slot": "toast-viewport",
        "aria-label": label,
        className: cn(
          "z-[100] flex max-h-full w-full flex-col-reverse p-[var(--pds-toast-inset)] md:max-w-[420px]",
          className
        ),
        ...props
      }
    );
  }
);
ToastViewport.displayName = "ToastViewport";
const toastVariants = cva(
  "group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--pds-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--pds-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full",
  {
    variants: {
      variant: {
        default: "text-foreground",
        destructive: "destructive group border-destructive bg-destructive text-destructive-foreground"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);
const Toast = React.forwardRef(
  ({ className, variant, open, defaultOpen, onOpenChange, style: userStyle, children, ...props }, forwardedRef) => {
    const config = useToastConfig();
    const [isOpen, setOpen] = useControllableState({
      prop: open,
      defaultProp: defaultOpen ?? true,
      onChange: onOpenChange
    });
    const presence = useToastPresence(isOpen);
    const close = React.useCallback(() => setOpen(false), [setOpen]);
    React.useEffect(() => {
      if (!isOpen) return;
      const { duration } = config;
      if (!duration || duration === Infinity) return;
      const timer = setTimeout(() => close(), duration);
      return () => clearTimeout(timer);
    }, [isOpen, config.duration, close]);
    const swipeStartRef = React.useRef(null);
    const [swipePhase, setSwipePhase] = React.useState("idle");
    const [swipeDelta, setSwipeDelta] = React.useState(0);
    const itemValue = React.useMemo(() => ({ close }), [close]);
    const isVertical = config.swipeDirection === "down" || config.swipeDirection === "up";
    const handlePointerDown = (event) => {
      if (!isOpen) return;
      if (event.target.closest("button")) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      swipeStartRef.current = { x: event.clientX, y: event.clientY };
      setSwipePhase("start");
    };
    const handlePointerMove = (event) => {
      const start = swipeStartRef.current;
      if (!isOpen || !start) return;
      const delta = isVertical ? event.clientY - start.y : event.clientX - start.x;
      setSwipeDelta(delta);
      setSwipePhase("move");
    };
    const handlePointerUp = (event) => {
      const start = swipeStartRef.current;
      if (!isOpen || !start) return;
      const delta = isVertical ? event.clientY - start.y : event.clientX - start.x;
      swipeStartRef.current = null;
      const past = config.swipeDirection === "right" || config.swipeDirection === "down" ? delta >= config.swipeThreshold : delta <= -config.swipeThreshold;
      if (past) {
        setSwipeDelta(delta);
        setSwipePhase("end");
        close();
      } else {
        setSwipePhase("cancel");
      }
    };
    if (presence === "absent") return null;
    const swipeVars = {};
    if (swipePhase === "move") {
      swipeVars[isVertical ? "--pds-toast-swipe-move-y" : "--pds-toast-swipe-move-x"] = String(swipeDelta) + "px";
    } else if (swipePhase === "end") {
      swipeVars[isVertical ? "--pds-toast-swipe-end-y" : "--pds-toast-swipe-end-x"] = String(swipeDelta) + "px";
    }
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref: forwardedRef,
        "data-slot": "toast",
        "data-variant": variant,
        "data-state": presence,
        "data-swipe": swipePhase === "idle" ? void 0 : swipePhase,
        role: "status",
        className: cn(toastVariants({ variant }), className),
        style: { ...swipeVars, ...userStyle },
        ...props,
        onPointerDown: handlePointerDown,
        onPointerMove: handlePointerMove,
        onPointerUp: handlePointerUp,
        children: /* @__PURE__ */ jsx(ToastItemContext.Provider, { value: itemValue, children })
      }
    );
  }
);
Toast.displayName = "Toast";
const ToastAction = React.forwardRef(({ className, altText, children, ...props }, ref) => /* @__PURE__ */ jsx(
  "button",
  {
    ref,
    "aria-label": altText,
    "data-slot": "toast-action",
    className: cn(
      "inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-sm font-medium ring-offset-background transition-colors hover-elevate focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 group-[.destructive]:border-(--state-toast-border) group-[.destructive]:hover:border-(--state-toast-hover) group-[.destructive]:focus:ring-destructive",
      className
    ),
    ...props,
    children
  }
));
ToastAction.displayName = "ToastAction";
const ToastClose = React.forwardRef(
  ({ className, children, onClick, ...props }, ref) => {
    const { close } = useToastItem();
    const handleClose = (event) => {
      if (onClick && !event.defaultPrevented) onClick(event);
      close();
    };
    return /* @__PURE__ */ jsx(
      "button",
      {
        ref,
        className: cn(
          "absolute right-2 top-2 rounded-md p-1 text-(--state-icon-soft) opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100 group-[.destructive]:text-(--state-icon-error) group-[.destructive]:hover:text-destructive-foreground group-[.destructive]:focus:ring-(--state-ring-error-soft)",
          className
        ),
        "toast-close": "",
        ...props,
        onClick: handleClose,
        children: children ?? /* @__PURE__ */ jsx(X, { className: "size-[var(--dim-mmmm)]" })
      }
    );
  }
);
ToastClose.displayName = "ToastClose";
const ToastTitle = React.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("text-sm font-semibold", className), ...props })
);
ToastTitle.displayName = "ToastTitle";
const ToastDescription = React.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("text-sm opacity-90", className), ...props })
);
ToastDescription.displayName = "ToastDescription";
export {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport
};
