'use client';

import * as React from 'react';

export type RovingOrientation = 'horizontal' | 'vertical';

export type RovingDirection = 'ltr' | 'rtl';

export interface RovingFocusOptions {
  orientation?: RovingOrientation;

  loop?: boolean;

  dir?: RovingDirection;
}

export interface RovingContainerProps {
  tabIndex: number;
  onFocus: (event: React.FocusEvent<HTMLElement>) => void;
  onMouseDown: () => void;
  onBlur: () => void;
}

export interface RovingItemProps {
  tabIndex: number;
  onMouseDown: (event: React.MouseEvent<HTMLElement>) => void;
  onFocus: () => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
}

type FocusIntent = 'prev' | 'next' | 'first' | 'last';

const MAP_KEY_TO_FOCUS_INTENT: Record<string, FocusIntent> = {
  ArrowLeft: 'prev',
  ArrowUp: 'prev',
  ArrowRight: 'next',
  ArrowDown: 'next',
  PageUp: 'first',
  Home: 'first',
  PageDown: 'last',
  End: 'last',
};

interface RovingItem {
  id: string;
  focusable: boolean;
  active: boolean;
  node: HTMLElement | null;
}

interface RovingFocusStore {
  orientation: RovingOrientation;
  dir: RovingDirection;
  loop: boolean;
  itemsRef: React.RefObject<RovingItem[]>;
  clickFocusRef: React.RefObject<boolean>;
  setTabStopId: (id: string | null) => void;
  setIsTabbingBackOut: (tabbingBackOut: boolean) => void;
  setFocusableCount: React.Dispatch<React.SetStateAction<number>>;
  tabStopId: string | null;
  isTabbingBackOut: boolean;
  focusableCount: number;
}

const RovingFocusContext = React.createContext<RovingFocusStore | null>(null);

export function RovingFocusProvider(props: {
  options?: RovingFocusOptions;
  children?: React.ReactNode;
}): React.ReactElement {
  const { options, children } = props;
  const orientation = options?.orientation ?? 'horizontal';
  const dir = options?.dir ?? 'ltr';
  const loop = options?.loop ?? false;
  const itemsRef = React.useRef<RovingItem[]>([]);
  const clickFocusRef = React.useRef(false);
  const [tabStopId, setTabStopId] = React.useState<string | null>(null);
  const [isTabbingBackOut, setIsTabbingBackOut] = React.useState(false);
  const [focusableCount, setFocusableCount] = React.useState(0);
  const store: RovingFocusStore = {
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
    focusableCount,
  };
  return <RovingFocusContext.Provider value={store}>{children}</RovingFocusContext.Provider>;
}

export function useRovingFocusContainer(): RovingContainerProps {
  const store = React.useContext(RovingFocusContext);
  if (!store) {
    throw new Error('useRovingFocusContainer must be used within a RovingFocusProvider');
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
          ...focusableItems.map((item) => item.node),
        ]);
      }
    },
    onMouseDown: () => {
      store.clickFocusRef.current = true;
    },
    onBlur: () => {
      store.setIsTabbingBackOut(false);
    },
  };
}

export function useRovingFocusItem(
  value: string,
  options?: { focusable?: boolean; active?: boolean },
): { ref: (node: HTMLElement | null) => void; rovingProps: RovingItemProps } {
  const store = React.useContext(RovingFocusContext);
  const focusable = options?.focusable ?? true;
  const active = options?.active ?? false;
  const nodeRef = React.useRef<HTMLElement | null>(null);
  const storeRef = React.useRef(store);
  storeRef.current = store;

  const ref = React.useCallback((node: HTMLElement | null) => {
    nodeRef.current = node;
  }, []);

  React.useEffect(() => {
    const current = storeRef.current;
    if (!current) return;
    const record: RovingItem = { id: value, focusable, active, node: nodeRef.current };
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
        onMouseDown: () => {},
        onFocus: () => {},
        onKeyDown: () => {},
      },
    };
  }

  const rovingProps: RovingItemProps = {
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
      if (event.key === 'Tab' && event.shiftKey) {
        store.setIsTabbingBackOut(true);
        return;
      }
      if (event.target !== event.currentTarget) return;
      const intent = getFocusIntent(event.key, store.orientation, store.dir);
      if (intent === undefined) return;
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      const focusableItems = store.itemsRef.current.filter((item) => item.focusable);
      let candidates: (HTMLElement | null)[] = focusableItems.map((item) => item.node);
      if (intent === 'last') {
        candidates = [...candidates].reverse();
      } else if (intent === 'prev' || intent === 'next') {
        if (intent === 'prev') candidates = [...candidates].reverse();
        const currentIndex = candidates.indexOf(event.currentTarget);
        candidates = store.loop
          ? wrapArray(candidates, currentIndex + 1)
          : candidates.slice(currentIndex + 1);
      }
      window.setTimeout(() => focusFirst(candidates), 0);
    },
  };

  return { ref, rovingProps };
}

export function composeEventHandlers<E>(
  originalHandler?: (event: E) => void,
  handler?: (event: E) => void,
): (event: E) => void {
  return (event) => {
    originalHandler?.(event);
    if (!(event as { defaultPrevented?: boolean }).defaultPrevented) {
      handler?.(event);
    }
  };
}

function getFocusIntent(
  key: string,
  orientation: RovingOrientation,
  dir: RovingDirection,
): FocusIntent | undefined {
  let normalizedKey = key;
  if (dir === 'rtl' && (normalizedKey === 'ArrowLeft' || normalizedKey === 'ArrowRight')) {
    normalizedKey = normalizedKey === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
  }
  if (
    orientation === 'vertical' &&
    (normalizedKey === 'ArrowLeft' || normalizedKey === 'ArrowRight')
  ) {
    return undefined;
  }
  if (
    orientation === 'horizontal' &&
    (normalizedKey === 'ArrowUp' || normalizedKey === 'ArrowDown')
  ) {
    return undefined;
  }
  return MAP_KEY_TO_FOCUS_INTENT[normalizedKey];
}

function wrapArray<T>(array: T[], startIndex: number): T[] {
  return array.map((_, index) => array[(startIndex + index) % array.length]);
}

function focusFirst(candidates: (HTMLElement | null)[]) {
  const previouslyFocusedElement = document.activeElement;
  for (const candidate of candidates) {
    if (!candidate) continue;
    if (candidate === previouslyFocusedElement) return;
    candidate.focus();
    if (document.activeElement !== previouslyFocusedElement) return;
  }
}
