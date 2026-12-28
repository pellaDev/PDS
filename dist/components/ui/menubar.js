import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import * as React from "react";
import { createPortal } from "react-dom";
import { Check, ChevronRight, Circle } from "lucide-react";
import { cn } from "../../lib/utils";
import {
  RovingFocusProvider,
  useRovingFocusItem,
  composeEventHandlers
} from "../../lib/roving-focus";
import "./menu-list.css";
import "./menu.css";
import "./scrollbar.css";
const MenubarRootContext = React.createContext({ activeMenuId: null, setActiveMenuId: () => {
}, lastOutsideCloseRef: { current: null } });
const MenubarMenuContext = React.createContext({ id: "", triggerRef: { current: null } });
const MenubarRadioGroupContext = React.createContext({});
let menubarCounter = 0;
function useMenubarId() {
  const [id] = React.useState(() => "menubar-menu-" + ++menubarCounter);
  return id;
}
let menubarItemCounter = 0;
function useMenubarItemId() {
  const [id] = React.useState(() => "menubar-item-" + ++menubarItemCounter);
  return id;
}
function composeRefs(...refs) {
  return (node) => {
    refs.forEach((ref) => {
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    });
  };
}
function MenubarMenu({ children }) {
  const id = useMenubarId();
  const triggerRef = React.useRef(null);
  return /* @__PURE__ */ jsx(MenubarMenuContext.Provider, { value: { id, triggerRef }, children });
}
function MenubarGroup({ children }) {
  return /* @__PURE__ */ jsx(Fragment, { children });
}
function MenubarPortal({ children }) {
  if (typeof document === "undefined") return /* @__PURE__ */ jsx(Fragment, { children });
  return createPortal(children, document.body);
}
const Menubar = React.forwardRef((props, ref) => {
  const { className, children, ...rest } = props;
  const [activeMenuId, setActiveMenuId] = React.useState(null);
  const lastOutsideCloseRef = React.useRef(null);
  return /* @__PURE__ */ jsx(MenubarRootContext.Provider, { value: { activeMenuId, setActiveMenuId, lastOutsideCloseRef }, children: /* @__PURE__ */ jsx(RovingFocusProvider, { options: { orientation: "horizontal", loop: true }, children: /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      className: cn(
        "flex h-9 items-center space-x-1 rounded-md pds-menubar p-1 shadow-sm",
        className
      ),
      ...rest,
      children
    }
  ) }) });
});
Menubar.displayName = "Menubar";
const MenubarTrigger = React.forwardRef((props, ref) => {
  const { className, children, ...rest } = props;
  const menu = React.useContext(MenubarMenuContext);
  const root = React.useContext(MenubarRootContext);
  const classes = cn(
    "flex cursor-default select-none items-center rounded-sm px-3 py-1 text-sm font-medium outline-none pds-list-item",
    className
  );
  const { ref: rovingRef, rovingProps } = useRovingFocusItem(menu.id, { focusable: true });
  const isActive = root.activeMenuId === menu.id;
  const handleKeyDown = composeEventHandlers(
    rovingProps.onKeyDown,
    (event) => {
      if (event.key === "ArrowDown" || event.key === "Enter") {
        event.preventDefault();
        root.setActiveMenuId(menu.id);
      } else if (event.key === "Escape") {
        event.preventDefault();
        root.setActiveMenuId(null);
      }
    }
  );
  return /* @__PURE__ */ jsx(
    "button",
    {
      type: "button",
      ref: composeRefs(rovingRef, menu.triggerRef, ref),
      role: "menuitem",
      "aria-haspopup": "menu",
      "aria-expanded": isActive,
      "data-state": isActive ? "open" : "closed",
      tabIndex: rovingProps.tabIndex,
      onMouseDown: rovingProps.onMouseDown,
      onFocus: rovingProps.onFocus,
      onKeyDown: handleKeyDown,
      onClick: () => {
        const stamp = root.lastOutsideCloseRef.current;
        if (stamp && stamp.menuId === menu.id && Date.now() - stamp.time < 350) return;
        root.setActiveMenuId((prev) => prev === menu.id ? null : menu.id);
      },
      className: classes,
      ...rest,
      children
    }
  );
});
MenubarTrigger.displayName = "MenubarTrigger";
const MenubarSubContext = React.createContext({ open: false, setOpen: () => {
}, triggerRef: { current: null } });
const MenubarSubTrigger = React.forwardRef(
  (props, ref) => {
    const { className, inset, children, ...rest } = props;
    const sub = React.useContext(MenubarSubContext);
    const classes = cn(
      "pds-menu-item pds-sub flex cursor-default select-none items-center gap-2 px-3 py-1.5 [&_svg]:pointer-events-none [&_svg]:size-[var(--dim-mmmm)]",
      inset && "pl-8",
      className
    );
    return /* @__PURE__ */ jsxs(
      "div",
      {
        role: "menuitem",
        ref: composeRefs(sub.triggerRef, ref),
        "data-state": sub.open ? "open" : "closed",
        "aria-haspopup": "menu",
        "aria-expanded": sub.open,
        onMouseEnter: () => sub.setOpen(true),
        onClick: () => sub.setOpen(true),
        className: classes,
        ...rest,
        children: [
          children,
          /* @__PURE__ */ jsx(ChevronRight, { className: "ml-auto size-[var(--dim-mmmm)]" })
        ]
      }
    );
  }
);
MenubarSubTrigger.displayName = "MenubarSubTrigger";
const MENUBAR_SUBCONTENT_CLASS = "z-50 min-w-[8rem] overflow-hidden p-1 pds-menu-sub-content pds-menubar-content data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-[--pds-menubar-content-transform-origin]";
const MenubarSubContent = React.forwardRef((props, ref) => {
  const { className, children, ...rest } = props;
  const sub = React.useContext(MenubarSubContext);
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
    content.style.setProperty("--pds-menubar-content-transform-origin", "left top");
  }, [sub.open, sub.triggerRef]);
  if (!sub.open) return null;
  return /* @__PURE__ */ jsx(MenubarPortal, { children: /* @__PURE__ */ jsx(
    "div",
    {
      ref: composeRefs(contentRef, ref),
      role: "menu",
      "data-state": "open",
      "data-side": "right",
      className: cn(MENUBAR_SUBCONTENT_CLASS, className),
      ...rest,
      children
    }
  ) });
});
MenubarSubContent.displayName = "MenubarSubContent";
function MenubarSub({ children }) {
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef(null);
  return /* @__PURE__ */ jsx(MenubarSubContext.Provider, { value: { open, setOpen, triggerRef }, children: /* @__PURE__ */ jsx("div", { "data-slot": "menubar-sub", children }) });
}
MenubarSub.displayName = "MenubarSub";
const MENUBAR_CONTENT_CLASS = "z-50 max-h-[var(--pds-menubar-content-available-height)] min-w-[8rem] overflow-y-auto overflow-x-hidden p-1 pds-scrollbar pds-menu-content pds-menubar-content data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-[--pds-menubar-content-transform-origin]";
const MenubarContent = React.forwardRef(
  (props, ref) => {
    const {
      className,
      align = "start",
      alignOffset = -4,
      sideOffset = 8,
      children,
      ...rest
    } = props;
    const menu = React.useContext(MenubarMenuContext);
    const root = React.useContext(MenubarRootContext);
    const contentRef = React.useRef(null);
    const isActive = root.activeMenuId === menu.id;
    React.useLayoutEffect(() => {
      if (!isActive) return;
      const content = contentRef.current;
      const trigger = menu.triggerRef.current;
      if (!content || !trigger) return;
      const rect = trigger.getBoundingClientRect();
      const side = "bottom";
      const width = content.offsetWidth;
      let top = rect.bottom + sideOffset;
      let left = align === "start" ? rect.left + alignOffset : align === "end" ? rect.right - width + alignOffset : rect.left + (rect.width - width) / 2;
      const maxTop = window.innerHeight - content.offsetHeight;
      if (top > maxTop) top = Math.max(0, maxTop);
      if (left < 0) left = 0;
      if (left + width > window.innerWidth) left = Math.max(0, window.innerWidth - width);
      const availableHeight = window.innerHeight - rect.bottom - sideOffset;
      const originX = align === "start" ? "left" : align === "end" ? "right" : "center";
      content.style.position = "fixed";
      content.style.top = String(top) + "px";
      content.style.left = String(left) + "px";
      content.style.setProperty(
        "--pds-menubar-content-available-height",
        String(availableHeight) + "px"
      );
      content.style.setProperty("--pds-menubar-content-transform-origin", originX + " top");
    }, [isActive, align, alignOffset, sideOffset, menu.triggerRef]);
    React.useEffect(() => {
      if (!isActive) return;
      const onPointerDown = (event) => {
        const target = event.target;
        if (contentRef.current?.contains(target)) return;
        if (menu.triggerRef.current?.contains(target)) return;
        root.lastOutsideCloseRef.current = { time: Date.now(), menuId: menu.id };
        root.setActiveMenuId(null);
      };
      const onKeyDown = (event) => {
        if (event.key === "Escape") {
          root.setActiveMenuId(null);
          menu.triggerRef.current?.focus();
        }
      };
      document.addEventListener("pointerdown", onPointerDown);
      document.addEventListener("keydown", onKeyDown);
      return () => {
        document.removeEventListener("pointerdown", onPointerDown);
        document.removeEventListener("keydown", onKeyDown);
      };
    }, [isActive, root.setActiveMenuId, menu.triggerRef]);
    if (!isActive) return null;
    return /* @__PURE__ */ jsx(MenubarPortal, { children: /* @__PURE__ */ jsx(
      "div",
      {
        ref: composeRefs(contentRef, ref),
        role: "menu",
        "data-state": "open",
        "data-side": "bottom",
        tabIndex: 0,
        className: cn(MENUBAR_CONTENT_CLASS, className),
        ...rest,
        children
      }
    ) });
  }
);
MenubarContent.displayName = "MenubarContent";
const MenubarItem = React.forwardRef(
  (props, ref) => {
    const { className, inset, format, selected, disabled, onSelect, children, ...rest } = props;
    const root = React.useContext(MenubarRootContext);
    const menu = React.useContext(MenubarMenuContext);
    const classes = cn(
      "pds-menu-item relative flex cursor-default select-none items-center gap-2 px-3 py-1.5 data-[disabled]:pointer-events-none [&>svg]:size-[var(--dim-mmmm)] [&>svg]:shrink-0",
      inset && "pl-8",
      className
    );
    const { ref: rovingRef, rovingProps } = useRovingFocusItem(useMenubarItemId(), {
      focusable: !disabled
    });
    const activate = () => {
      if (disabled) return;
      onSelect?.();
      root.setActiveMenuId(null);
      menu.triggerRef.current?.focus();
    };
    const handleKeyDown = composeEventHandlers(
      rovingProps.onKeyDown,
      (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          activate();
        }
      }
    );
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref: composeRefs(rovingRef, ref),
        role: "menuitem",
        "data-format": format,
        "data-selected": selected || void 0,
        "data-disabled": disabled || void 0,
        "aria-disabled": disabled || void 0,
        tabIndex: rovingProps.tabIndex,
        onMouseDown: rovingProps.onMouseDown,
        onFocus: rovingProps.onFocus,
        onKeyDown: handleKeyDown,
        onClick: activate,
        className: classes,
        ...rest,
        children
      }
    );
  }
);
MenubarItem.displayName = "MenubarItem";
const MenubarCheckboxItem = React.forwardRef(
  (props, ref) => {
    const { className, checked, onCheckedChange, disabled, children, ...rest } = props;
    const root = React.useContext(MenubarRootContext);
    const menu = React.useContext(MenubarMenuContext);
    const classes = cn(
      "pds-menu-item relative flex cursor-default select-none items-center py-1.5 pl-8 pr-3 data-[disabled]:pointer-events-none",
      className
    );
    const { ref: rovingRef, rovingProps } = useRovingFocusItem(useMenubarItemId(), {
      focusable: !disabled
    });
    const toggle = () => {
      if (disabled) return;
      onCheckedChange?.(checked !== true);
      root.setActiveMenuId(null);
      menu.triggerRef.current?.focus();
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
        ref: composeRefs(rovingRef, ref),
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
          /* @__PURE__ */ jsx("span", { className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center", children: checked === true ? /* @__PURE__ */ jsx(Check, { className: "size-[var(--dim-mmmm)]" }) : null }),
          children
        ]
      }
    );
  }
);
MenubarCheckboxItem.displayName = "MenubarCheckboxItem";
function MenubarRadioGroup({
  value,
  onValueChange,
  children
}) {
  return /* @__PURE__ */ jsx(MenubarRadioGroupContext.Provider, { value: { value, onValueChange }, children });
}
MenubarRadioGroup.displayName = "MenubarRadioGroup";
const MenubarRadioItem = React.forwardRef(
  (props, ref) => {
    const { className, value, disabled, children, ...rest } = props;
    const root = React.useContext(MenubarRootContext);
    const menu = React.useContext(MenubarMenuContext);
    const group = React.useContext(MenubarRadioGroupContext);
    const classes = cn(
      "pds-menu-item relative flex cursor-default select-none items-center py-1.5 pl-8 pr-3 data-[disabled]:pointer-events-none",
      className
    );
    const { ref: rovingRef, rovingProps } = useRovingFocusItem(useMenubarItemId(), {
      focusable: !disabled
    });
    const select = () => {
      if (disabled || value === void 0) return;
      group.onValueChange?.(value);
      root.setActiveMenuId(null);
      menu.triggerRef.current?.focus();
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
        ref: composeRefs(rovingRef, ref),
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
          /* @__PURE__ */ jsx("span", { className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center", children: value !== void 0 && value === group.value ? /* @__PURE__ */ jsx(Circle, { className: "size-[var(--dim-mmmm)] fill-current" }) : null }),
          children
        ]
      }
    );
  }
);
MenubarRadioItem.displayName = "MenubarRadioItem";
const MenubarLabel = React.forwardRef(
  (props, ref) => {
    const { className, inset, children, ...rest } = props;
    const classes = cn("pds-menu-label px-3 py-1.5", inset && "pl-8", className);
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref,
        role: "presentation",
        className: classes,
        ...rest,
        children
      }
    );
  }
);
MenubarLabel.displayName = "MenubarLabel";
const MenubarSeparator = React.forwardRef((props, ref) => {
  const { className, ...rest } = props;
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      role: "separator",
      className: cn("pds-menu-separator -mx-1 my-1 h-px", className),
      ...rest
    }
  );
});
MenubarSeparator.displayName = "MenubarSeparator";
function MenubarShortcut({ className, ...rest }) {
  return /* @__PURE__ */ jsx("span", { className: cn("ml-auto text-xs tracking-widest opacity-60", className), ...rest });
}
MenubarShortcut.displayname = "MenubarShortcut";
export {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarPortal,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger
};
