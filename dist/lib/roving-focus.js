"use client";
import { jsx } from "react/jsx-runtime";
import * as React from "react";
const MAP_KEY_TO_FOCUS_INTENT = {
  ArrowLeft: "prev",
  ArrowUp: "prev",
  ArrowRight: "next",
  ArrowDown: "next",
  PageUp: "first",
  Home: "first",
  PageDown: "last",
  End: "last"
};
const RovingFocusContext = React.createContext(null);
function RovingFocusProvider(props) {
  const { options, children } = props;
  const orientation = options?.orientation ?? "horizontal";
  const dir = options?.dir ?? "ltr";
  const loop = options?.loop ?? false;
  const itemsRef = React.useRef([]);
  const clickFocusRef = React.useRef(false);
  const [tabStopId, setTabStopId] = React.useState(null);
  const [isTabbingBackOut, setIsTabbingBackOut] = React.useState(false);
  const [focusableCount, setFocusableCount] = React.useState(0);
  const store = {
    orientation,
    dir,
    loop,
    itemsRef,
    clickFocusRef,
    setTabStopId,
    setIsTabbingBackOut,
    setFocusableCount,
    tabStopId,
    isTabbingBackOut,
    focusableCount
  };
  return /* @__PURE__ */ jsx(RovingFocusContext.Provider, { value: store, children });
}
function useRovingFocusContainer() {
  const store = React.useContext(RovingFocusContext);
  if (!store) {
    throw new Error("useRovingFocusContainer must be used within a RovingFocusProvider");
  }
  return {
    tabIndex: store.isTabbingBackOut || store.focusableCount === 0 ? -1 : 0,
    onFocus: (event) => {
      const isKeyboardFocus = !store.clickFocusRef.current;
      store.clickFocusRef.current = false;
      if (event.target === event.currentTarget && isKeyboardFocus && !store.isTabbingBackOut) {
        const focusableItems = store.itemsRef.current.filter((item) => item.focusable);
        const activeItem = focusableItems.find((item) => item.active);
        const currentItem = focusableItems.find((item) => item.id === store.tabStopId);
        focusFirst([
          activeItem?.node ?? null,
          currentItem?.node ?? null,
          ...focusableItems.map((item) => item.node)
        ]);
      }
    },
    onMouseDown: () => {
      store.clickFocusRef.current = true;
    },
    onBlur: () => {
      store.setIsTabbingBackOut(false);
    }
  };
}
function useRovingFocusItem(value, options) {
  const store = React.useContext(RovingFocusContext);
  const focusable = options?.focusable ?? true;
  const active = options?.active ?? false;
  const nodeRef = React.useRef(null);
  const storeRef = React.useRef(store);
  storeRef.current = store;
  const ref = React.useCallback((node) => {
    nodeRef.current = node;
  }, []);
  React.useEffect(() => {
    const current = storeRef.current;
    if (!current) return;
    const record = { id: value, focusable, active, node: nodeRef.current };
    current.itemsRef.current.push(record);
    if (focusable) current.setFocusableCount((count) => count + 1);
    return () => {
      const index = current.itemsRef.current.indexOf(record);
      if (index >= 0) current.itemsRef.current.splice(index, 1);
      if (focusable) current.setFocusableCount((count) => count - 1);
    };
  }, [value, focusable]);
  React.useEffect(() => {
    const current = storeRef.current;
    if (!current) return;
    const record = current.itemsRef.current.find((item) => item.id === value);
    if (record) record.active = active;
  }, [active, value]);
  if (!store) {
    return {
      ref,
      rovingProps: {
        tabIndex: -1,
        onMouseDown: () => {
        },
        onFocus: () => {
        },
        onKeyDown: () => {
        }
      }
    };
  }
  const rovingProps = {
    tabIndex: store.tabStopId === value ? 0 : -1,
    onMouseDown: (event) => {
      if (!focusable) {
        event.preventDefault();
      } else {
        store.setTabStopId(value);
      }
    },
    onFocus: () => {
      store.setTabStopId(value);
    },
    onKeyDown: (event) => {
      if (event.key === "Tab" && event.shiftKey) {
        store.setIsTabbingBackOut(true);
        return;
      }
      if (event.target !== event.currentTarget) return;
      const intent = getFocusIntent(event.key, store.orientation, store.dir);
      if (intent === void 0) return;
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      const focusableItems = store.itemsRef.current.filter((item) => item.focusable);
      let candidates = focusableItems.map((item) => item.node);
      if (intent === "last") {
        candidates = [...candidates].reverse();
      } else if (intent === "prev" || intent === "next") {
        if (intent === "prev") candidates = [...candidates].reverse();
        const currentIndex = candidates.indexOf(event.currentTarget);
        candidates = store.loop ? wrapArray(candidates, currentIndex + 1) : candidates.slice(currentIndex + 1);
      }
      window.setTimeout(() => focusFirst(candidates), 0);
    }
  };
  return { ref, rovingProps };
}
function composeEventHandlers(originalHandler, handler) {
  return (event) => {
    originalHandler?.(event);
    if (!event.defaultPrevented) {
      handler?.(event);
    }
  };
}
function getFocusIntent(key, orientation, dir) {
  let normalizedKey = key;
  if (dir === "rtl" && (normalizedKey === "ArrowLeft" || normalizedKey === "ArrowRight")) {
    normalizedKey = normalizedKey === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
  }
  if (orientation === "vertical" && (normalizedKey === "ArrowLeft" || normalizedKey === "ArrowRight")) {
    return void 0;
  }
  if (orientation === "horizontal" && (normalizedKey === "ArrowUp" || normalizedKey === "ArrowDown")) {
    return void 0;
  }
  return MAP_KEY_TO_FOCUS_INTENT[normalizedKey];
}
function wrapArray(array, startIndex) {
  return array.map((_, index) => array[(startIndex + index) % array.length]);
}
function focusFirst(candidates) {
  const previouslyFocusedElement = document.activeElement;
  for (const candidate of candidates) {
    if (!candidate) continue;
    if (candidate === previouslyFocusedElement) return;
    candidate.focus();
    if (document.activeElement !== previouslyFocusedElement) return;
  }
}
export {
  RovingFocusProvider,
  composeEventHandlers,
  useRovingFocusContainer,
  useRovingFocusItem
};
