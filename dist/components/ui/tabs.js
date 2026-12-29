"use client";
import { jsx } from "react/jsx-runtime";
import * as React from "react";
import { cn } from "../../lib/utils";
import { cva } from "class-variance-authority";
import { Icon } from "./icon";
import {
  composeEventHandlers,
  RovingFocusProvider,
  useRovingFocusContainer,
  useRovingFocusItem
} from "../../lib/roving-focus";
import "./scrollbar.css";
import "./tabs.css";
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
const TabsContext = React.createContext(null);
function useTabsContext(componentName) {
  const context = React.useContext(TabsContext);
  if (!context) {
    throw new Error(componentName + " must be used within a Tabs");
  }
  return context;
}
const cardVariants = cva(
  "relative block text-muted-foreground [--pds-card-bridge-x:0rem] [--pds-card-bridge-y:0rem] [--pds-card-bridge-w:0rem] [--pds-card-bridge-h:0rem] [--pds-card-content-bg:var(--pds-surface-canvas-bg,var(--pds-card-bg))] [--pds-card-strip-inset:var(--dim-s)] [--pds-scrollbar-thumb:transparent] [--pds-scrollbar-track-bg:transparent] [--pds-card-box-c:transparent] [--pds-card-box-w:var(--dim-zero)] [--pds-card-content-shadow:var(--shadow-button)] [--pds-card-bridge-fill:var(--pds-card-content-bg)] [--pds-card-bridge-c:transparent] [--pds-card-bridge-w:var(--dim-zero)] [--pds-card-fade-l:0rem] [--pds-card-fade-r:0rem]"
);
const Tabs = React.forwardRef((props, ref) => {
  const {
    children,
    value,
    defaultValue,
    onValueChange,
    orientation = "horizontal",
    dir = "ltr",
    activationMode = "automatic",
    loop = true,
    ...rootProps
  } = props;
  const baseId = React.useId();
  const [selectedValue, setSelectedValue] = useControllableState({
    prop: value,
    defaultProp: defaultValue ?? "",
    onChange: onValueChange
  });
  const contextValue = React.useMemo(
    () => ({
      value: selectedValue,
      setValue: setSelectedValue,
      orientation,
      dir,
      activationMode,
      baseId
    }),
    [selectedValue, setSelectedValue, orientation, dir, activationMode, baseId]
  );
  return /* @__PURE__ */ jsx(TabsContext.Provider, { value: contextValue, children: /* @__PURE__ */ jsx(RovingFocusProvider, { options: { orientation, dir, loop }, children: /* @__PURE__ */ jsx("div", { ref, "data-orientation": orientation, ...rootProps, children }) }) });
});
Tabs.displayName = "Tabs";
const TabsList = React.forwardRef((props, ref) => {
  const { className, size = "default", ...listProps } = props;
  const tabsContext = useTabsContext("TabsList");
  const rovingContainer = useRovingFocusContainer();
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      role: "tablist",
      "aria-orientation": tabsContext.orientation,
      "data-orientation": tabsContext.orientation,
      className: cn(
        "flex items-center justify-center [border-radius:var(--radius-lg)] [background-color:var(--pds-surface-canvas-bg)] p-[var(--dim-sss)] text-muted-foreground [flex-wrap:var(--pds-row-wrap)] [width:var(--pds-block-width)]",
        size === "mobile" && "flex w-full",
        className
      ),
      ...listProps,
      ...rovingContainer
    }
  );
});
TabsList.displayName = "TabsList";
const TabsTrigger = React.forwardRef((props, ref) => {
  const { value, disabled, className, size = "default", children, ...triggerProps } = props;
  const tabsContext = useTabsContext("TabsTrigger");
  const isSelected = tabsContext.value === value;
  const triggerId = tabsContext.baseId + "-trigger-" + value;
  const contentId = tabsContext.baseId + "-content-" + value;
  const { ref: rovingRef, rovingProps } = useRovingFocusItem(value, {
    focusable: !disabled,
    active: isSelected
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
    "button",
    {
      ref: composedRef,
      type: "button",
      role: "tab",
      "aria-selected": isSelected,
      "aria-controls": contentId,
      id: triggerId,
      "data-state": isSelected ? "active" : "inactive",
      "data-orientation": tabsContext.orientation,
      "data-disabled": disabled ? "" : void 0,
      disabled,
      className: cn(
        "inline-flex items-center justify-center whitespace-nowrap font-medium transition-all [min-height:var(--pds-touch-min)] [flex:var(--pds-item-grow)_1_auto] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 [ring-offset-color:var(--pds-surface-bg)] disabled:pointer-events-none disabled:opacity-[var(--opacity-disabled)] data-[state=active]:shadow data-[state=active]:text-foreground data-[state=active]:[background-color:var(--pds-surface-bg)]",
        "[border-radius:var(--radius-md)] [padding-inline:var(--dim-s)] [padding-block:var(--dim-sss)] [font-size:var(--type-body2-size)] [line-height:var(--type-body2-lh)]",
        size === "mobile" && "flex-1",
        className
      ),
      ...triggerProps,
      ...rovingProps,
      onMouseDown: composeEventHandlers(rovingProps.onMouseDown, (event) => {
        if (!disabled && event.button === 0 && !event.ctrlKey) {
          tabsContext.setValue(value);
        } else {
          event.preventDefault();
        }
      }),
      onKeyDown: composeEventHandlers(rovingProps.onKeyDown, (event) => {
        if (disabled || event.target !== event.currentTarget) return;
        if (event.key === " " || event.key === "Enter") tabsContext.setValue(value);
      }),
      onFocus: composeEventHandlers(
        rovingProps.onFocus,
        (_event) => {
          if (tabsContext.activationMode !== "manual" && !isSelected && !disabled)
            tabsContext.setValue(value);
        }
      ),
      children
    }
  );
});
TabsTrigger.displayName = "TabsTrigger";
const TabsContent = React.forwardRef((props, ref) => {
  const { value, className, forceMount, children, ...contentProps } = props;
  const tabsContext = useTabsContext("TabsContent");
  const isSelected = tabsContext.value === value;
  if (!isSelected && !forceMount) return null;
  const triggerId = tabsContext.baseId + "-trigger-" + value;
  const contentId = tabsContext.baseId + "-content-" + value;
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      role: "tabpanel",
      "aria-labelledby": triggerId,
      id: contentId,
      "data-state": isSelected ? "active" : "inactive",
      "data-orientation": tabsContext.orientation,
      hidden: !isSelected,
      className: cn(
        "[margin-top:var(--dim-ss)] [ring-offset-color:var(--pds-surface-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className
      ),
      ...contentProps,
      children
    }
  );
});
TabsContent.displayName = "TabsContent";
const TabsCard = React.forwardRef((props, ref) => {
  const {
    className,
    children,
    value,
    defaultValue,
    onValueChange,
    orientation = "horizontal",
    dir = "ltr",
    activationMode = "automatic",
    loop = true,
    ...cardProps
  } = props;
  const kids = children === void 0 || children === null ? [] : Array.isArray(children) ? children : [children];
  const firstValueOf = (nodes, depth) => {
    if (depth <= 0) return void 0;
    for (const node of nodes) {
      const own = node.props;
      if (!own) continue;
      if (typeof own.value === "string") return own.value;
      if (own.children !== void 0) {
        const nested = Array.isArray(own.children) ? own.children : [own.children];
        const found = firstValueOf(nested, depth - 1);
        if (found) return found;
      }
    }
    return void 0;
  };
  const baseId = React.useId();
  const [selectedValue, setSelectedValue] = useControllableState({
    prop: value,
    defaultProp: defaultValue ?? firstValueOf(kids, 2) ?? "",
    onChange: onValueChange
  });
  const contextValue = React.useMemo(
    () => ({
      value: selectedValue,
      setValue: setSelectedValue,
      orientation,
      dir,
      activationMode,
      baseId
    }),
    [selectedValue, setSelectedValue, orientation, dir, activationMode, baseId]
  );
  return /* @__PURE__ */ jsx(TabsContext.Provider, { value: contextValue, children: /* @__PURE__ */ jsx(RovingFocusProvider, { options: { orientation, dir, loop }, children: /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      "data-slot": "tabs-card",
      "data-pds-card-tone": "",
      "data-orientation": orientation,
      className: cn(cardVariants(), className),
      ...cardProps,
      children: [
        ...kids,
        /* @__PURE__ */ jsx(
          "span",
          {
            "aria-hidden": true,
            className: "absolute pointer-events-none [left:var(--pds-card-bridge-x)] [top:var(--pds-card-bridge-y)] [width:var(--pds-card-bridge-w)] [height:var(--pds-card-bridge-h)] [background-color:var(--pds-card-bridge-fill)] [border-width:var(--pds-card-bridge-w)] [border-color:var(--pds-card-bridge-c)] [border-style:solid]"
          },
          "__pds-card-bridge"
        )
      ]
    }
  ) }) });
});
TabsCard.displayName = "TabsCard";
const TabsCardList = React.forwardRef((props, ref) => {
  const {
    className,
    children,
    value,
    defaultValue,
    onValueChange,
    orientation,
    dir,
    activationMode,
    ...navProps
  } = props;
  const raw = children === void 0 || children === null ? [] : Array.isArray(children) ? children : [children];
  const kids = raw.filter((kid) => !(typeof kid === "string" && !kid.trim()));
  const tabsContext = useTabsContext("TabsCardList");
  const rovingContainer = useRovingFocusContainer();
  const navProbe = React.useRef(null);
  React.useEffect(() => {
    const nav = navProbe.current ? navProbe.current.parentElement : null;
    if (!nav) return;
    const list = nav.querySelector("[data-pds-tabs-card-list]");
    if (!list) return;
    const card = nav.closest('[data-slot="tabs-card"]');
    const apply = () => {
      const chips = Array.from(list.children).filter(
        (kid) => kid.hasAttribute("data-state")
      );
      const activeIdx = chips.findIndex((kid) => kid.getAttribute("data-state") === "active");
      const portBox = list.getBoundingClientRect();
      let clipLeft = false;
      let clipRight = false;
      for (const kid of chips) {
        if (!kid.hasAttribute("data-state")) continue;
        const kidBox = kid.getBoundingClientRect();
        if (kidBox.left < portBox.left - 0.5 && kidBox.right > portBox.left + 0.5) clipLeft = true;
        if (kidBox.right > portBox.right + 0.5 && kidBox.left < portBox.right - 0.5)
          clipRight = true;
      }
      list.style.setProperty("--pds-card-fade-l", clipLeft ? "var(--dim-s)" : "0rem");
      list.style.setProperty("--pds-card-fade-r", clipRight ? "var(--dim-s)" : "0rem");
      for (const affordance of Array.from(
        nav.querySelectorAll("[data-pds-card-affordance]")
      )) {
        const goesLeft = affordance.getAttribute("data-pds-card-side") === "left";
        const usable = activeIdx >= 0 && (goesLeft ? activeIdx > 0 : activeIdx < chips.length - 1);
        if (usable) {
          affordance.removeAttribute("inert");
          affordance.style.visibility = "visible";
        } else {
          affordance.setAttribute("inert", "");
          affordance.style.visibility = "hidden";
        }
      }
    };
    const link = () => {
      if (!card) return;
      const clear = () => card.style.setProperty("--pds-card-bridge-w", "0rem");
      const active = list.querySelector('[data-state="active"]');
      const content = Array.from(card.querySelectorAll('[data-slot="tabs-content"]')).find(
        (node) => !node.hidden
      );
      if (!active || !content) {
        clear();
        return;
      }
      const box = card.getBoundingClientRect();
      const chip = active.getBoundingClientRect();
      const strip = list.getBoundingClientRect();
      if (!chip.width || !chip.height || chip.left < strip.left || chip.right > strip.right) {
        clear();
        return;
      }
      const styles = getComputedStyle(card);
      const num = (name) => {
        const raw2 = styles.getPropertyValue(name).trim();
        const value2 = parseFloat(raw2);
        if (!Number.isFinite(value2)) return 0;
        if (raw2.includes("rem")) {
          const root = parseFloat(styles.fontSize);
          return value2 * (Number.isFinite(root) ? root : 16);
        }
        return value2;
      };
      const top = chip.bottom - num("--dim-sss");
      const bottom = content.getBoundingClientRect().top - box.top + num("--dim-ssss");
      if (bottom <= top) {
        clear();
        return;
      }
      card.style.setProperty("--pds-card-bridge-x", String(chip.left - box.left) + "px");
      card.style.setProperty("--pds-card-bridge-y", String(top) + "px");
      card.style.setProperty("--pds-card-bridge-w", String(chip.width) + "px");
      card.style.setProperty("--pds-card-bridge-h", String(bottom - top) + "px");
    };
    const measure = () => {
      apply();
      link();
    };
    requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    const stateObserver = new MutationObserver(measure);
    stateObserver.observe(list, { attributes: true, subtree: true });
    list.addEventListener("scroll", measure);
    let dragFrom = null;
    let dragBase = 0;
    const dragDown = (event) => {
      if (event.pointerType === "touch") return;
      const hit = event.target;
      if (hit && hit.closest("[data-pds-card-affordance]") !== null) return;
      dragFrom = 0;
      dragBase = list.scrollLeft;
    };
    const dragMove = (event) => {
      if (dragFrom === null) return;
      const max = list.scrollWidth - list.clientWidth;
      dragBase += event.movementX;
      const want = Math.round(Math.max(0, Math.min(dragBase, max)));
      if (want !== list.scrollLeft) list.scrollLeft = want;
    };
    const dragEnd = () => {
      dragFrom = null;
    };
    nav.addEventListener("pointerdown", dragDown);
    nav.addEventListener("pointermove", dragMove);
    nav.addEventListener("pointerup", dragEnd);
    nav.addEventListener("pointercancel", dragEnd);
    nav.addEventListener("pointerleave", dragEnd);
    return () => {
      observer.disconnect();
      stateObserver.disconnect();
      list.removeEventListener("scroll", measure);
      nav.removeEventListener("pointerdown", dragDown);
      nav.removeEventListener("pointermove", dragMove);
      nav.removeEventListener("pointerup", dragEnd);
      nav.removeEventListener("pointercancel", dragEnd);
      nav.removeEventListener("pointerleave", dragEnd);
    };
  }, []);
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      "data-pds-card-nav": "",
      className: cn(
        "flex items-center whitespace-nowrap [flex-wrap:nowrap] [gap:var(--dim-s)] w-full",
        "[border-top-left-radius:var(--radius-lg)] [border-top-right-radius:var(--radius-lg)] [border-inline-width:calc(var(--pds-card-box-w)_+_var(--pds-card-strip-inset))] [border-block-width:var(--pds-card-box-w)] [border-color:var(--pds-card-box-c)] [border-style:solid]",
        className
      ),
      ...navProps,
      children: [
        /* @__PURE__ */ jsx(TabsCardScroll, { side: "left" }, "__pds-card-chev-left"),
        /* @__PURE__ */ jsx(
          "span",
          {
            "aria-hidden": true,
            "data-pds-card-nav-probe": "",
            className: "hidden",
            ref: navProbe
          },
          "__pds-card-nav-probe"
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            role: "tablist",
            "aria-orientation": tabsContext.orientation,
            "data-pds-tabs-card-list": "",
            "data-orientation": tabsContext.orientation,
            className: cn(
              "flex items-center whitespace-nowrap [flex-wrap:nowrap] [gap:var(--dim-s)] [flex-1] [min-w:0] [overflow-x:auto] [overflow-y:hidden] pds-scrollbar-hide [-webkit-mask-image:linear-gradient(to_right,transparent,black_var(--pds-card-fade-l),black_calc(100%_-_var(--pds-card-fade-r)),transparent)] [mask-image:linear-gradient(to_right,transparent,black_var(--pds-card-fade-l),black_calc(100%_-_var(--pds-card-fade-r)),transparent)]"
            ),
            ...rovingContainer,
            children: kids
          },
          "__pds-card-scroller"
        ),
        /* @__PURE__ */ jsx(TabsCardScroll, { side: "right" }, "__pds-card-chev-right")
      ]
    }
  );
});
TabsCardList.displayName = "TabsCardList";
const advanceTab = (list, dir) => {
  const chips = Array.from(list.children).filter(
    (node) => node.hasAttribute("data-state")
  );
  const activeIdx = chips.findIndex((node) => node.getAttribute("data-state") === "active");
  const nextIdx = activeIdx + dir;
  if (activeIdx < 0 || nextIdx < 0 || nextIdx >= chips.length) return;
  const target = chips[nextIdx];
  const port = list.getBoundingClientRect();
  const box = target.getBoundingClientRect();
  const maxLeft = list.scrollWidth - list.clientWidth;
  let want = list.scrollLeft;
  if (box.left < port.left - 0.5) want = list.scrollLeft + (port.left - box.left);
  else if (box.right > port.right + 0.5) want = list.scrollLeft - (box.right - port.right);
  list.scrollLeft = Math.round(Math.max(0, Math.min(want, maxLeft)));
  target.focus();
  target.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 }));
};
const TabsCardScroll = React.forwardRef(({ className, side = "left", ...props }, ref) => {
  const advance = (target, dir) => {
    const nav = target ? target.closest("[data-pds-card-nav]") : null;
    const list = nav ? nav.querySelector("[data-pds-tabs-card-list]") : null;
    if (list) advanceTab(list, dir);
  };
  return /* @__PURE__ */ jsx(
    "button",
    {
      ref,
      type: "button",
      "data-pds-card-affordance": "",
      "data-pds-card-side": side,
      "aria-label": side === "left" ? "Select the previous tab" : "Select the next tab",
      onClick: (event) => advance(event.target, side === "left" ? -1 : 1),
      onKeyDown: (event) => {
        if (event.key === "ArrowRight") advance(event.target, 1);
        else if (event.key === "ArrowLeft") advance(event.target, -1);
      },
      className: cn(
        "shrink-0",
        "[min-w:var(--pds-touch-min)] [min-h:var(--pds-touch-min)] [padding:var(--dim-sss)]",
        "items-center justify-center cursor-pointer text-muted-foreground hover:text-foreground rounded-md active:[background-color:var(--pds-surface-bg)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 [ring-offset-color:var(--pds-surface-bg)]",
        className
      ),
      ...props,
      children: /* @__PURE__ */ jsx(
        Icon,
        {
          name: side === "left" ? "chevron-left" : "chevron-right",
          size: "mini",
          strokeWidth: 3,
          className: "pointer-events-none"
        }
      )
    }
  );
});
TabsCardScroll.displayName = "TabsCardScroll";
const TabsCardTrigger = React.forwardRef((props, ref) => {
  const { value, disabled, className, children, ...triggerProps } = props;
  const tabsContext = useTabsContext("TabsCardTrigger");
  const isSelected = tabsContext.value === value;
  const triggerId = tabsContext.baseId + "-trigger-" + value;
  const contentId = tabsContext.baseId + "-content-" + value;
  const { ref: rovingRef, rovingProps } = useRovingFocusItem(value, {
    focusable: !disabled,
    active: isSelected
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
    "button",
    {
      ref: composedRef,
      type: "button",
      role: "tab",
      "aria-selected": isSelected,
      "aria-controls": contentId,
      id: triggerId,
      "data-state": isSelected ? "active" : "inactive",
      "data-orientation": tabsContext.orientation,
      "data-disabled": disabled ? "" : void 0,
      disabled,
      className: cn(
        "inline-flex items-center justify-center whitespace-nowrap font-medium transition-all [min-height:var(--pds-touch-min)] [flex-grow:var(--pds-item-grow)] [flex-shrink:0] [flex-basis:auto] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 [ring-offset-color:var(--pds-surface-bg)] disabled:pointer-events-none disabled:opacity-[var(--opacity-disabled)] data-[state=active]:text-foreground data-[state=active]:[background-color:var(--pds-card-content-bg)] data-[state=inactive]:[background-color:transparent]",
        "[border-top-left-radius:var(--radius-md)] [border-top-right-radius:var(--radius-md)] [padding-inline:var(--dim-s)] [padding-block:var(--dim-sss)] [font-size:var(--type-body2-size)] [line-height:var(--type-body2-lh)]",
        className
      ),
      ...triggerProps,
      ...rovingProps,
      onMouseDown: composeEventHandlers(rovingProps.onMouseDown, (event) => {
        if (!disabled && event.button === 0 && !event.ctrlKey) {
          tabsContext.setValue(value);
        } else {
          event.preventDefault();
        }
      }),
      onKeyDown: composeEventHandlers(rovingProps.onKeyDown, (event) => {
        if (disabled || event.target !== event.currentTarget) return;
        if (event.key === " " || event.key === "Enter") tabsContext.setValue(value);
      }),
      onFocus: composeEventHandlers(
        rovingProps.onFocus,
        (_event) => {
          if (tabsContext.activationMode !== "manual" && !isSelected && !disabled)
            tabsContext.setValue(value);
        }
      ),
      children
    }
  );
});
TabsCardTrigger.displayName = "TabsCardTrigger";
const TabsCardContent = React.forwardRef((props, ref) => {
  const { value, className, forceMount, children, ...contentProps } = props;
  const tabsContext = useTabsContext("TabsCardContent");
  const isSelected = tabsContext.value === value;
  if (!isSelected && !forceMount) return null;
  const triggerId = tabsContext.baseId + "-trigger-" + value;
  const contentId = tabsContext.baseId + "-content-" + value;
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      role: "tabpanel",
      "data-slot": "tabs-content",
      "aria-labelledby": triggerId,
      id: contentId,
      "data-state": isSelected ? "active" : "inactive",
      "data-orientation": tabsContext.orientation,
      hidden: !isSelected,
      className: cn(
        "[margin-top:var(--dim-zero)] [padding-bottom:var(--dim-s)] [padding-top:var(--dim-s)] [border-top-left-radius:var(--radius-lg)] [border-top-right-radius:var(--radius-lg)] [border-bottom-left-radius:var(--radius-lg)] [border-bottom-right-radius:var(--radius-lg)] [background-color:var(--pds-card-content-bg)] [border-width:var(--pds-card-box-w)] [border-color:var(--pds-card-box-c)] [border-style:solid] [box-shadow:var(--pds-card-content-shadow)] [padding-inline:var(--dim-s)] [ring-offset-color:var(--pds-surface-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className
      ),
      ...contentProps,
      children
    }
  );
});
TabsCardContent.displayName = "TabsCardContent";
export {
  Tabs,
  TabsCard,
  TabsCardContent,
  TabsCardList,
  TabsCardScroll,
  TabsCardTrigger,
  TabsContent,
  TabsList,
  TabsTrigger
};
