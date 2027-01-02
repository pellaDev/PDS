"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import * as React from "react";
import { createPortal } from "react-dom";
import { Icon } from "./icon";
import { cn } from "../../lib/utils";
import { Slot } from "../../lib/slot";
import { useDevicePortal } from "../../hooks/use-mobile";
import { usePdsConfig } from "../../config";
import { fieldVariants } from "./field";
import {
  RovingFocusProvider,
  useRovingFocusContainer,
  useRovingFocusItem,
  composeEventHandlers
} from "../../lib/roving-focus";
import "./menu.css";
import "./scrollbar.css";
const MenuContext = React.createContext("dropdown");
const MenuRuntimeContext = React.createContext(null);
function useMenuRuntime(name) {
  const runtime = React.useContext(MenuRuntimeContext);
  if (!runtime) throw new Error(name + " must be used within a Menu");
  return runtime;
}
function useControllableState(props) {
  const { prop, defaultProp, onChange } = props;
  const [uncontrolled, setUncontrolled] = React.useState(defaultProp);
  const isControlled = prop !== void 0;
  const value = isControlled ? prop : uncontrolled;
  const valueRef = React.useRef(value);
  const onChangeRef = React.useRef(onChange);
  React.useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  React.useEffect(() => {
    valueRef.current = value;
  }, [value]);
  const setValue = React.useCallback(
    (next) => {
      const resolved = typeof next === "function" ? next(valueRef.current) : next;
      valueRef.current = resolved;
      if (!isControlled) setUncontrolled(resolved);
      if (resolved !== prop) onChangeRef.current?.(resolved);
    },
    [isControlled, prop]
  );
  return [value, setValue];
}
function composeRefs(...refs) {
  return (node) => {
    refs.forEach((ref) => {
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    });
  };
}
function composeClick(primary, secondary) {
  return (event) => {
    primary?.(event);
    if (!event.defaultPrevented) secondary?.(event);
  };
}
function MenuRoot({
  mode = "dropdown",
  open,
  defaultOpen,
  onOpenChange,
  children,
  ...rest
}) {
  const [isOpen, setIsOpen] = useControllableState({
    prop: open,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange
  });
  const triggerRef = React.useRef(null);
  const lastOutsideCloseRef = React.useRef(0);
  const [contextPoint, setContextPoint] = React.useState(null);
  const runtime = React.useMemo(
    () => ({
      open: isOpen,
      setOpen: setIsOpen,
      triggerRef,
      contextPoint,
      setContextPoint,
      lastOutsideCloseRef
    }),
    [isOpen, setIsOpen, contextPoint, setContextPoint]
  );
  return /* @__PURE__ */ jsx(MenuContext.Provider, { value: mode, children: /* @__PURE__ */ jsx(MenuRuntimeContext.Provider, { value: runtime, children: /* @__PURE__ */ jsx(RovingFocusProvider, { options: { orientation: "vertical", loop: true }, children: /* @__PURE__ */ jsx("div", { "data-mode": mode, ...rest, children }) }) }) });
}
function MenuTrigger({
  className,
  asChild,
  children,
  ...rest
}) {
  const mode = React.useContext(MenuContext);
  const runtime = useMenuRuntime("MenuTrigger");
  const fieldStyle = usePdsConfig().fieldStyle;
  const fieldClasses = asChild || mode !== "dropdown" ? "" : fieldVariants({ size: "sm", tone: fieldStyle });
  const classes = cn(fieldClasses, "pds-menu-trigger", className);
  const triggerProps = {
    className: classes,
    ref: composeRefs(runtime.triggerRef, rest.ref),
    "aria-haspopup": "menu",
    "aria-expanded": runtime.open,
    onClick: composeClick(rest.onClick, () => {
      if (mode === "dropdown") {
        if (Date.now() - runtime.lastOutsideCloseRef.current < 350) return;
        runtime.setOpen((prev) => !prev);
        runtime.setContextPoint(null);
      }
    }),
    onContextMenu: composeClick(rest.onContextMenu, (event) => {
      if (mode === "context") {
        event.preventDefault();
        runtime.setContextPoint({ x: event.clientX, y: event.clientY });
        runtime.setOpen(true);
      }
    })
  };
  if (asChild) {
    return /* @__PURE__ */ jsx(Slot, { ...triggerProps, ...rest, children });
  }
  return /* @__PURE__ */ jsx("button", { type: "button", ...triggerProps, ...rest, children });
}
const CONTENT_ANIMATION = "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2";
const MENU_CLOSE_ANIM_MS = 350;
function MenuContent({
  className,
  sideOffset = 4,
  align = "start",
  wide = false,
  children,
  ...rest
}) {
  const mode = React.useContext(MenuContext);
  const runtime = useMenuRuntime("MenuContent");
  const portalContainer = useDevicePortal();
  const contentRef = React.useRef(null);
  const [presence, setPresence] = React.useState("absent");
  const prevOpenRef = React.useRef(runtime.open);
  React.useEffect(() => {
    if (runtime.open) {
      setPresence("open");
      prevOpenRef.current = true;
    } else {
      setPresence((prev) => prev === "open" ? "closed" : prev);
      prevOpenRef.current = false;
    }
  }, [runtime.open]);
  React.useEffect(() => {
    if (presence !== "closed") return;
    const timer = window.setTimeout(() => setPresence("absent"), MENU_CLOSE_ANIM_MS);
    return () => window.clearTimeout(timer);
  }, [presence]);
  React.useLayoutEffect(() => {
    if (presence !== "open") return;
    const content = contentRef.current;
    const anchor = mode === "context" && runtime.contextPoint ? {
      left: runtime.contextPoint.x,
      top: runtime.contextPoint.y,
      right: runtime.contextPoint.x,
      bottom: runtime.contextPoint.y,
      width: 0,
      height: 0
    } : runtime.triggerRef.current?.getBoundingClientRect();
    if (!content || !anchor) return;
    const portalRect = portalContainer ? portalContainer.getBoundingClientRect() : null;
    const originX0 = portalRect ? portalRect.left : 0;
    const originY0 = portalRect ? portalRect.top : 0;
    const viewWidth = portalRect ? portalRect.width : window.innerWidth;
    const viewHeight = portalRect ? portalRect.height : window.innerHeight;
    const aLeft = anchor.left - originX0;
    const aTop = anchor.top - originY0;
    const aRight = anchor.right - originX0;
    const aBottom = anchor.bottom - originY0;
    const side = "bottom";
    if (wide && mode === "dropdown" && anchor.width > 0) {
      content.style.width = String(anchor.width) + "px";
    }
    const width = content.offsetWidth;
    const height = content.offsetHeight;
    let top = side === "bottom" ? aBottom + sideOffset : aTop - sideOffset - height;
    let left = align === "start" ? aLeft : align === "end" ? aRight - width : aLeft + (anchor.width - width) / 2;
    const maxTop = viewHeight - height;
    if (top > maxTop) top = Math.max(0, maxTop);
    if (left < 0) left = 0;
    if (left + width > viewWidth) left = Math.max(0, viewWidth - width);
    const availableHeight = side === "bottom" ? viewHeight - aBottom - sideOffset : aTop - sideOffset;
    const originX = align === "start" ? "left" : align === "end" ? "right" : "center";
    const originY = side === "bottom" ? "top" : "bottom";
    const prefix = mode === "dropdown" ? "--pds-dropdown-menu-content" : "--pds-context-menu-content";
    content.style.position = "fixed";
    content.style.top = String(top) + "px";
    content.style.left = String(left) + "px";
    content.style.setProperty(prefix + "-available-height", String(availableHeight) + "px");
    content.style.setProperty(prefix + "-transform-origin", originX + " " + originY);
  }, [presence, mode, align, sideOffset, wide, runtime.contextPoint, runtime.triggerRef]);
  React.useEffect(() => {
    if (presence !== "open") return;
    const onPointerDown = (event) => {
      const target = event.target;
      if (contentRef.current?.contains(target)) return;
      if (runtime.triggerRef.current?.contains(target)) return;
      runtime.lastOutsideCloseRef.current = Date.now();
      runtime.setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        runtime.setOpen(false);
        runtime.triggerRef.current?.focus();
      }
    };
    const onBlur = () => {
      runtime.lastOutsideCloseRef.current = Date.now();
      runtime.setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("blur", onBlur);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("blur", onBlur);
    };
  }, [presence, runtime.setOpen, runtime.triggerRef]);
  if (presence === "absent") return null;
  const containerProps = useRovingFocusContainer();
  const baseClass = mode === "dropdown" ? "z-50 max-h-[var(--pds-dropdown-menu-content-available-height)] min-w-[8rem] overflow-y-auto overflow-x-hidden p-1 pds-scrollbar pds-menu-content" : "z-50 max-h-[var(--pds-context-menu-content-available-height)] min-w-[8rem] overflow-y-auto overflow-x-hidden p-1 pds-scrollbar pds-menu-content";
  const originClass = mode === "dropdown" ? "origin-[--pds-dropdown-menu-content-transform-origin]" : "origin-[--pds-context-menu-content-transform-origin]";
  return /* @__PURE__ */ jsx(
    SlotPortal,
    {
      container: portalContainer ?? (typeof document !== "undefined" ? document.body : void 0),
      children: /* @__PURE__ */ jsx(
        "div",
        {
          ref: contentRef,
          role: "menu",
          "data-state": presence === "open" ? "open" : "closed",
          "data-side": "bottom",
          "data-orientation": "vertical",
          "data-wide": wide || void 0,
          tabIndex: containerProps.tabIndex,
          onFocus: containerProps.onFocus,
          onMouseDown: containerProps.onMouseDown,
          onBlur: containerProps.onBlur,
          className: cn(baseClass, CONTENT_ANIMATION, originClass, className),
          ...rest,
          children
        }
      )
    }
  );
}
function SlotPortal({
  container,
  children
}) {
  if (!container || typeof document === "undefined") return /* @__PURE__ */ jsx(Fragment, { children });
  return createPortal(children, container);
}
const ITEM_BASE = "pds-menu-item relative flex cursor-default select-none items-center gap-2 px-3 py-1.5 data-[disabled]:pointer-events-none [&>svg]:size-[var(--dim-mmmm)] [&>svg]:shrink-0";
function MenuItem({
  className,
  inset,
  format,
  disabled,
  onSelect,
  children,
  ...rest
}) {
  const runtime = useMenuRuntime("MenuItem");
  const classes = cn(ITEM_BASE, inset && "pl-8", className);
  const { ref: rovingRef, rovingProps } = useRovingFocusItem(String(useMenuItemId()), {
    focusable: !disabled
  });
  const handleKeyDown = composeEventHandlers(
    rovingProps.onKeyDown,
    (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        if (!disabled) {
          onSelect?.();
          runtime.setOpen(false);
          runtime.triggerRef.current?.focus();
        }
      }
    }
  );
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref: composeRefs(rovingRef, rest.ref),
      role: "menuitem",
      "data-format": format,
      "data-disabled": disabled || void 0,
      "aria-disabled": disabled || void 0,
      tabIndex: rovingProps.tabIndex,
      onMouseDown: rovingProps.onMouseDown,
      onFocus: rovingProps.onFocus,
      onKeyDown: handleKeyDown,
      onClick: () => {
        if (!disabled) {
          onSelect?.();
          runtime.setOpen(false);
          runtime.triggerRef.current?.focus();
        }
      },
      className: classes,
      ...rest,
      children
    }
  );
}
let menuItemCounter = 0;
function useMenuItemId() {
  const [id] = React.useState(() => "menu-item-" + ++menuItemCounter);
  return id;
}
const CHECK_ITEM_BASE = "pds-menu-item relative flex cursor-default select-none items-center py-1.5 pl-8 pr-3 data-[disabled]:pointer-events-none";
function ItemIndicator({ active, children }) {
  return active ? /* @__PURE__ */ jsx(Fragment, { children }) : null;
}
function MenuCheckboxItem({
  className,
  checked,
  onCheckedChange,
  disabled,
  children,
  ...rest
}) {
  const runtime = useMenuRuntime("MenuCheckboxItem");
  const classes = cn(CHECK_ITEM_BASE, className);
  const { ref: rovingRef, rovingProps } = useRovingFocusItem(String(useMenuItemId()), {
    focusable: !disabled
  });
  const toggle = () => {
    if (disabled) return;
    onCheckedChange?.(checked !== true);
    runtime.setOpen(false);
    runtime.triggerRef.current?.focus();
  };
  const handleKeyDown = composeEventHandlers(
    rovingProps.onKeyDown,
    (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        toggle();
      }
    }
  );
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: composeRefs(rovingRef, rest.ref),
      role: "menuitemcheckbox",
      "aria-checked": checked === "indeterminate" ? "mixed" : checked === true,
      "data-disabled": disabled || void 0,
      "aria-disabled": disabled || void 0,
      tabIndex: rovingProps.tabIndex,
      onMouseDown: rovingProps.onMouseDown,
      onFocus: rovingProps.onFocus,
      onKeyDown: handleKeyDown,
      onClick: toggle,
      className: classes,
      ...rest,
      children: [
        /* @__PURE__ */ jsx("span", { className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center", children: /* @__PURE__ */ jsx(ItemIndicator, { active: checked === true, children: /* @__PURE__ */ jsx(Icon, { name: "check", size: "mini" }) }) }),
        children
      ]
    }
  );
}
const MenuRadioGroupContext = React.createContext({});
function MenuRadioGroup({
  value,
  onValueChange,
  children,
  ...rest
}) {
  return /* @__PURE__ */ jsx(MenuRadioGroupContext.Provider, { value: { value, onValueChange }, children: /* @__PURE__ */ jsx("div", { role: "radiogroup", ...rest, children }) });
}
function MenuRadioItem({
  className,
  value,
  disabled,
  children,
  ...rest
}) {
  const runtime = useMenuRuntime("MenuRadioItem");
  const group = React.useContext(MenuRadioGroupContext);
  const classes = cn(CHECK_ITEM_BASE, className);
  const { ref: rovingRef, rovingProps } = useRovingFocusItem(String(useMenuItemId()), {
    focusable: !disabled
  });
  const select = () => {
    if (disabled || value === void 0) return;
    group.onValueChange?.(value);
    runtime.setOpen(false);
    runtime.triggerRef.current?.focus();
  };
  const handleKeyDown = composeEventHandlers(
    rovingProps.onKeyDown,
    (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        select();
      }
    }
  );
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: composeRefs(rovingRef, rest.ref),
      role: "menuitemradio",
      "aria-checked": value !== void 0 && value === group.value,
      "data-disabled": disabled || void 0,
      "aria-disabled": disabled || void 0,
      tabIndex: rovingProps.tabIndex,
      onMouseDown: rovingProps.onMouseDown,
      onFocus: rovingProps.onFocus,
      onKeyDown: handleKeyDown,
      onClick: select,
      className: classes,
      ...rest,
      children: [
        /* @__PURE__ */ jsx("span", { className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center", children: /* @__PURE__ */ jsx(ItemIndicator, { active: value !== void 0 && value === group.value, children: /* @__PURE__ */ jsx(Icon, { name: "circle", className: "fill-current size-2" }) }) }),
        children
      ]
    }
  );
}
function MenuLabel({
  className,
  inset,
  children,
  ...rest
}) {
  const classes = cn("pds-menu-label px-3 py-1.5", inset && "pl-8", className);
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "presentation",
      className: classes,
      ...rest,
      children
    }
  );
}
function MenuSeparator({ className, ...rest }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "separator",
      className: cn("pds-menu-separator -mx-1 my-1 h-px", className),
      ...rest
    }
  );
}
function MenuShortcut({ className, ...rest }) {
  return /* @__PURE__ */ jsx("span", { className: cn("ml-auto text-xs tracking-widest opacity-60", className), ...rest });
}
const MenuSubContext = React.createContext({ open: false, setOpen: () => {
}, triggerRef: { current: null } });
function MenuSub({ children }) {
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef(null);
  return /* @__PURE__ */ jsx(MenuSubContext.Provider, { value: { open, setOpen, triggerRef }, children });
}
function MenuSubTrigger({
  className,
  inset,
  children,
  ...rest
}) {
  const sub = React.useContext(MenuSubContext);
  const classes = cn(
    "pds-menu-item pds-sub relative flex cursor-default select-none items-center gap-2 px-3 py-1.5 data-[disabled]:pointer-events-none [&>svg]:size-[var(--dim-mmmm)] [&>svg]:shrink-0",
    inset && "pl-8",
    className
  );
  const { ref: rovingRef, rovingProps } = useRovingFocusItem(String(useMenuItemId()), {
    focusable: true
  });
  const openSub = () => {
    sub.setOpen(true);
  };
  const handleKeyDown = composeEventHandlers(
    rovingProps.onKeyDown,
    (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        openSub();
      }
      if (event.key === "Enter") {
        event.preventDefault();
        sub.setOpen((prev) => !prev);
      }
    }
  );
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: composeRefs(rovingRef, sub.triggerRef, rest.ref),
      role: "menuitem",
      "data-state": sub.open ? "open" : "closed",
      "aria-haspopup": "menu",
      "aria-expanded": sub.open,
      tabIndex: rovingProps.tabIndex,
      onMouseDown: rovingProps.onMouseDown,
      onFocus: rovingProps.onFocus,
      onKeyDown: handleKeyDown,
      onClick: () => sub.setOpen((prev) => !prev),
      className: classes,
      ...rest,
      children: [
        children,
        /* @__PURE__ */ jsx(Icon, { name: "chevron-right", size: "mini", className: "ml-auto" })
      ]
    }
  );
}
function MenuSubContent({
  className,
  children,
  ...rest
}) {
  const sub = React.useContext(MenuSubContext);
  const contentRef = React.useRef(null);
  React.useLayoutEffect(() => {
    if (!sub.open) return;
    const content = contentRef.current;
    const trigger = sub.triggerRef.current;
    if (!content || !trigger) return;
    const rect = trigger.getBoundingClientRect();
    content.style.position = "fixed";
    content.style.top = String(Math.min(rect.top, window.innerHeight - content.offsetHeight)) + "px";
    content.style.left = String(rect.right + 4) + "px";
    content.style.setProperty("--pds-dropdown-menu-content-transform-origin", "left top");
    content.style.setProperty("--pds-context-menu-content-transform-origin", "left top");
  }, [sub.open, sub.triggerRef]);
  if (!sub.open) return null;
  const containerProps = useRovingFocusContainer();
  return /* @__PURE__ */ jsx(SlotPortal, { container: useDevicePortal(), children: /* @__PURE__ */ jsx(
    "div",
    {
      ref: contentRef,
      role: "menu",
      "data-state": "open",
      "data-side": "right",
      tabIndex: containerProps.tabIndex,
      onFocus: containerProps.onFocus,
      onMouseDown: containerProps.onMouseDown,
      onBlur: containerProps.onBlur,
      className: cn(
        "z-50 min-w-[8rem] overflow-hidden p-1 pds-menu-sub-content",
        CONTENT_ANIMATION,
        "origin-[--pds-dropdown-menu-content-transform-origin]",
        className
      ),
      ...rest,
      children
    }
  ) });
}
const Menu = Object.assign(MenuRoot, {
  Trigger: MenuTrigger,
  Content: MenuContent,
  Item: MenuItem,
  CheckboxItem: MenuCheckboxItem,
  RadioGroup: MenuRadioGroup,
  RadioItem: MenuRadioItem,
  Label: MenuLabel,
  Separator: MenuSeparator,
  Shortcut: MenuShortcut,
  Sub: MenuSub,
  SubTrigger: MenuSubTrigger,
  SubContent: MenuSubContent
});
export {
  Menu
};
