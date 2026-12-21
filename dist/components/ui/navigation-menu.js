import { jsx, jsxs } from "react/jsx-runtime";
import * as React from "react";
import { cva } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";
import {
  composeEventHandlers,
  RovingFocusProvider,
  useRovingFocusItem
} from "../../lib/roving-focus";
import "./menu-list.css";
let navMenuItemCounter = 0;
function useNavMenuItemId() {
  const [id] = React.useState(() => {
    navMenuItemCounter += 1;
    return "pds-navmenu-item-" + navMenuItemCounter;
  });
  return id;
}
const NAVMENU_ROOT_CLASS = "relative z-10 flex max-w-max flex-1 items-center justify-center";
const NAVMENU_LIST_CLASS = "group flex flex-1 list-none items-center justify-center space-x-1";
const NAVMENU_CONTENT_CLASS = "left-0 top-0 w-full data-[motion^=from-]:animate-in data-[motion^=to-]:animate-out data-[motion^=from-]:fade-in data-[motion^=to-]:fade-out data-[motion=from-end]:slide-in-from-right-52 data-[motion=from-start]:slide-in-from-left-52 data-[motion=to-end]:slide-out-to-right-52 data-[motion=to-start]:slide-out-to-left-52 md:absolute md:w-auto ";
const NAVMENU_VIEWPORT_OUTER_CLASS = "absolute left-0 top-full flex justify-center";
const NAVMENU_VIEWPORT_INNER_CLASS = "origin-top-center relative mt-1.5 h-[var(--radix-navigation-menu-viewport-height)] w-full overflow-hidden rounded-md border bg-popover text-popover-foreground shadow data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-90 md:w-[var(--radix-navigation-menu-viewport-width)]";
const NAVMENU_INDICATOR_CLASS = "top-full z-[1] flex h-1.5 items-end justify-center overflow-hidden data-[state=visible]:animate-in data-[state=hidden]:animate-out data-[state=hidden]:fade-out data-[state=visible]:fade-in";
const NAVMENU_INDICATOR_INNER_CLASS = "relative top-[60%] h-2 w-2 rotate-45 rounded-tl-sm bg-border shadow-md";
const NAVMENU_TRIGGER_STYLE = "group inline-flex h-9 w-max items-center justify-center rounded-md bg-surface px-4 py-2 text-sm font-medium transition-colors hover-elevate pds-list-item focus:outline-none disabled:pointer-events-none disabled:opacity-50";
const NAVMENU_TRIGGER_CHEVRON_CLASS = "relative top-[1px] ml-1 h-3 w-3 transition duration-300 group-data-[state=open]:rotate-180";
const navigationMenuTriggerStyle = cva(NAVMENU_TRIGGER_STYLE);
function composeRefs(...refs) {
  return (node) => {
    refs.forEach((ref) => {
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    });
  };
}
const NavigationMenuRootContext = React.createContext(null);
function useNavigationMenuRoot(componentName) {
  const context = React.useContext(NavigationMenuRootContext);
  if (!context) {
    throw new Error(componentName + " must be used within a NavigationMenu");
  }
  return context;
}
const NavigationMenuItemContext = React.createContext(null);
function useNavigationMenuItem(componentName) {
  const context = React.useContext(NavigationMenuItemContext);
  if (!context) {
    throw new Error(componentName + " must be used within a NavigationMenuItem");
  }
  return context;
}
const NavigationMenu = React.forwardRef(
  (props, ref) => {
    const { className, children, viewport = true, ...rest } = props;
    const [activeValue, setActiveValueState] = React.useState("");
    const previousValueRef = React.useRef("");
    const [items, setItems] = React.useState([]);
    const [viewportContent, setViewportContentState] = React.useState(/* @__PURE__ */ new Map());
    const navRef = React.useRef(null);
    const setActiveValue = React.useCallback((value) => {
      setActiveValueState((prev) => {
        previousValueRef.current = prev;
        return prev === value ? "" : value;
      });
    }, []);
    const registerItem = React.useCallback((entry) => {
      setItems(
        (prev) => prev.some((item) => item.value === entry.value) ? prev : [...prev, entry]
      );
    }, []);
    const unregisterItem = React.useCallback((value) => {
      setItems((prev) => prev.filter((item) => item.value !== value));
    }, []);
    const setViewportContent = React.useCallback(
      (value, entry) => {
        setViewportContentState((prev) => {
          const existing = prev.get(value);
          if (entry === null) {
            if (!existing) return prev;
            const next2 = new Map(prev);
            next2.delete(value);
            return next2;
          }
          const next = new Map(prev);
          next.set(value, entry);
          return next;
        });
      },
      []
    );
    React.useEffect(() => {
      if (!activeValue) return;
      const handler = (event) => {
        const node = navRef.current;
        if (node && !node.contains(event.target)) {
          setActiveValue("");
        }
      };
      document.addEventListener("pointerdown", handler);
      return () => document.removeEventListener("pointerdown", handler);
    }, [activeValue, setActiveValue]);
    const rootValue = React.useMemo(
      () => ({
        viewport,
        activeValue,
        setActiveValue,
        previousValue: previousValueRef.current,
        items,
        registerItem,
        unregisterItem,
        viewportContent,
        setViewportContent
      }),
      [
        viewport,
        activeValue,
        setActiveValue,
        items,
        registerItem,
        unregisterItem,
        viewportContent,
        setViewportContent
      ]
    );
    return /* @__PURE__ */ jsx(NavigationMenuRootContext.Provider, { value: rootValue, children: /* @__PURE__ */ jsx(
      "nav",
      {
        ref: composeRefs(navRef, ref),
        "aria-label": "Main",
        className: cn(NAVMENU_ROOT_CLASS, className),
        ...rest,
        children: /* @__PURE__ */ jsxs(RovingFocusProvider, { options: { orientation: "horizontal", loop: true }, children: [
          children,
          viewport ? /* @__PURE__ */ jsx(NavigationMenuViewport, {}) : null
        ] })
      }
    ) });
  }
);
NavigationMenu.displayName = "NavigationMenu";
const NavigationMenuList = React.forwardRef(
  (props, ref) => {
    const { className, children, ...rest } = props;
    return /* @__PURE__ */ jsx(
      "ul",
      {
        ref,
        className: cn(NAVMENU_LIST_CLASS, className),
        ...rest,
        children
      }
    );
  }
);
NavigationMenuList.displayName = "NavigationMenuList";
function NavigationMenuItem({ value, className, children, ...rest }) {
  const root = useNavigationMenuRoot("NavigationMenuItem");
  const autoId = useNavMenuItemId();
  const itemValue = value ?? autoId;
  const triggerRef = React.useRef(null);
  React.useEffect(() => {
    root.registerItem({ value: itemValue, triggerRef });
    return () => root.unregisterItem(itemValue);
  }, [itemValue, root.registerItem, root.unregisterItem]);
  return /* @__PURE__ */ jsx(NavigationMenuItemContext.Provider, { value: { value: itemValue, triggerRef }, children: /* @__PURE__ */ jsx("li", { className, ...rest, children }) });
}
NavigationMenuItem.displayName = "NavigationMenuItem";
const NavigationMenuTrigger = React.forwardRef(
  (props, ref) => {
    const { className, children, disabled, onClick, onPointerEnter, onKeyDown, ...rest } = props;
    const root = useNavigationMenuRoot("NavigationMenuTrigger");
    const item = useNavigationMenuItem("NavigationMenuTrigger");
    const roving = useRovingFocusItem(item.value, { focusable: !disabled });
    const open = root.activeValue === item.value;
    const triggerRef = item.triggerRef;
    const setTriggerRef = (node) => {
      roving.ref(node);
      triggerRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    };
    return /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        ref: setTriggerRef,
        disabled,
        "aria-haspopup": "menu",
        "aria-expanded": open,
        "data-state": open ? "open" : "closed",
        className: cn(navigationMenuTriggerStyle(), "group", className),
        ...rest,
        ...roving.rovingProps,
        onKeyDown: composeEventHandlers(roving.rovingProps.onKeyDown, (event) => {
          if (event.key === "ArrowDown" || event.key === "Enter") {
            event.preventDefault();
            root.setActiveValue(item.value);
          } else if (event.key === "Escape") {
            event.preventDefault();
            root.setActiveValue("");
            triggerRef.current?.focus();
          } else {
            onKeyDown?.(event);
          }
        }),
        onClick: composeEventHandlers(onClick, () => {
          root.setActiveValue(item.value);
        }),
        onPointerEnter: composeEventHandlers(onPointerEnter, () => {
          if (!open) root.setActiveValue(item.value);
        }),
        children: [
          children,
          " ",
          /* @__PURE__ */ jsx(ChevronDown, { className: NAVMENU_TRIGGER_CHEVRON_CLASS, "aria-hidden": "true" })
        ]
      }
    );
  }
);
NavigationMenuTrigger.displayName = "NavigationMenuTrigger";
const NavigationMenuContent = React.forwardRef(
  (props, ref) => {
    const { className, forceMount, children, ...rest } = props;
    const root = useNavigationMenuRoot("NavigationMenuContent");
    const item = useNavigationMenuItem("NavigationMenuContent");
    React.useLayoutEffect(() => {
      if (!root.viewport) return;
      root.setViewportContent(item.value, {
        className,
        children,
        props: rest,
        forceMount: Boolean(forceMount)
      });
      return () => {
        root.setViewportContent(item.value, null);
      };
    }, [item.value, root.viewport, root.setViewportContent]);
    if (!root.viewport) {
      return /* @__PURE__ */ jsx(
        "div",
        {
          ref,
          className: cn(NAVMENU_CONTENT_CLASS, className),
          "data-state": root.activeValue === item.value ? "open" : "closed",
          ...rest,
          children
        }
      );
    }
    return null;
  }
);
NavigationMenuContent.displayName = "NavigationMenuContent";
function NavigationMenuLink({ className, children, ...rest }) {
  return /* @__PURE__ */ jsx("a", { className, ...rest, children });
}
NavigationMenuLink.displayName = "NavigationMenuLink";
const NavigationMenuViewport = React.forwardRef(
  (props, ref) => {
    const { className, ...rest } = props;
    const root = useNavigationMenuRoot("NavigationMenuViewport");
    const open = Boolean(root.activeValue);
    const activeContentValue = open ? root.activeValue : "";
    const viewportRef = React.useRef(null);
    const contentRef = React.useRef(null);
    const [size, setSize] = React.useState(null);
    React.useEffect(() => {
      const node = contentRef.current;
      if (!node) return;
      const observer = new ResizeObserver(() => {
        setSize({ width: node.offsetWidth, height: node.offsetHeight });
      });
      observer.observe(node);
      return () => observer.disconnect();
    }, [activeContentValue]);
    React.useLayoutEffect(() => {
      const node = viewportRef.current;
      if (!node || !size) return;
      node.style.setProperty("--radix-navigation-menu-viewport-width", size.width + "px");
      node.style.setProperty("--radix-navigation-menu-viewport-height", size.height + "px");
    }, [size]);
    const itemValues = root.items.map((entry) => entry.value);
    const index = itemValues.indexOf(activeContentValue);
    const prevIndex = itemValues.indexOf(root.previousValue);
    let motion = null;
    if (open && index !== -1 && prevIndex !== -1 && index !== prevIndex) {
      motion = index > prevIndex ? "from-end" : "from-start";
    }
    const entries = Array.from(root.viewportContent.entries());
    return /* @__PURE__ */ jsx("div", { className: NAVMENU_VIEWPORT_OUTER_CLASS, children: /* @__PURE__ */ jsx(
      "div",
      {
        ref: composeRefs(viewportRef, ref),
        "data-state": open ? "open" : "closed",
        className: cn(NAVMENU_VIEWPORT_INNER_CLASS, className),
        style: { pointerEvents: open ? void 0 : "none" },
        ...rest,
        children: entries.map(([value, entry]) => {
          const isActive = activeContentValue === value;
          if (!isActive && !entry.forceMount) return null;
          return /* @__PURE__ */ jsx(
            "div",
            {
              ref: isActive ? contentRef : void 0,
              className: cn(NAVMENU_CONTENT_CLASS, entry.className),
              "data-state": isActive ? "open" : "closed",
              "data-motion": motion ?? void 0,
              ...entry.props,
              children: entry.children
            },
            value
          );
        })
      }
    ) });
  }
);
NavigationMenuViewport.displayName = "NavigationMenuViewport";
const NavigationMenuIndicator = React.forwardRef(
  (props, ref) => {
    const { className, ...rest } = props;
    const root = useNavigationMenuRoot("NavigationMenuIndicator");
    const open = Boolean(root.activeValue);
    const indicatorRef = React.useRef(null);
    React.useLayoutEffect(() => {
      const node = indicatorRef.current;
      if (!node) return;
      if (!open) {
        node.style.setProperty("--radix-navigation-menu-indicator-translate-x", "0px");
        return;
      }
      const activeEntry = root.items.find((entry) => entry.value === root.activeValue);
      const trigger = activeEntry?.triggerRef.current;
      if (trigger) {
        const parent = trigger.offsetParent;
        const baseLeft = parent ? trigger.offsetLeft : 0;
        node.style.setProperty(
          "--radix-navigation-menu-indicator-translate-x",
          baseLeft + trigger.offsetWidth / 2 + "px"
        );
      }
    }, [open, root.activeValue, root.items]);
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref: composeRefs(indicatorRef, ref),
        role: "presentation",
        "data-state": open ? "visible" : "hidden",
        className: cn(NAVMENU_INDICATOR_CLASS, className),
        ...rest,
        children: /* @__PURE__ */ jsx("div", { className: NAVMENU_INDICATOR_INNER_CLASS })
      }
    );
  }
);
NavigationMenuIndicator.displayName = "NavigationMenuIndicator";
export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
  navigationMenuTriggerStyle
};
