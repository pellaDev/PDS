'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './icon';

import { cn } from '../../lib/utils';
import { Slot } from '../../lib/slot';
import { useDevicePortal } from '../../hooks/use-mobile';
import { usePdsConfig } from '../../config';
import { fieldVariants } from './field';
import {
  RovingFocusProvider,
  useRovingFocusContainer,
  useRovingFocusItem,
  composeEventHandlers,
} from '../../lib/roving-focus';

import './menu.css';
import './scrollbar.css';

export type MenuMode = 'dropdown' | 'context';

const MenuContext = React.createContext<MenuMode>('dropdown');

interface MenuRuntime {
  open: boolean;
  setOpen: (next: boolean | ((prev: boolean) => boolean)) => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  contextPoint: { x: number; y: number } | null;
  setContextPoint: (point: { x: number; y: number } | null) => void;
  lastOutsideCloseRef: React.RefObject<number>;
}
const MenuRuntimeContext = React.createContext<MenuRuntime | null>(null);

function useMenuRuntime(name: string): MenuRuntime {
  const runtime = React.useContext(MenuRuntimeContext);
  if (!runtime) throw new Error(name + ' must be used within a Menu');
  return runtime;
}

function useControllableState<T>(props: {
  prop: T | undefined;
  defaultProp: T;
  onChange?: (state: T) => void;
}): [T, (next: T | ((prev: T) => T)) => void] {
  const { prop, defaultProp, onChange } = props;
  const [uncontrolled, setUncontrolled] = React.useState<T>(defaultProp);
  const isControlled = prop !== undefined;
  const value = isControlled ? (prop as T) : uncontrolled;
  const valueRef = React.useRef(value);
  const onChangeRef = React.useRef(onChange);
  React.useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  React.useEffect(() => {
    valueRef.current = value;
  }, [value]);
  const setValue = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === 'function' ? (next as (prev: T) => T)(valueRef.current) : next;
      valueRef.current = resolved;
      if (!isControlled) setUncontrolled(resolved);
      if (resolved !== (prop as T)) onChangeRef.current?.(resolved);
    },
    [isControlled, prop],
  );
  return [value, setValue];
}

function composeRefs(...refs: any[]) {
  return (node: any) => {
    refs.forEach((ref) => {
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    });
  };
}

function composeClick(
  primary?: (event: React.MouseEvent) => void,
  secondary?: (event: React.MouseEvent) => void,
) {
  return (event: React.MouseEvent) => {
    primary?.(event);
    if (!event.defaultPrevented) secondary?.(event);
  };
}

function MenuRoot({
  mode = 'dropdown',
  open,
  defaultOpen,
  onOpenChange,
  children,
  ...rest
}: {
  mode?: MenuMode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
} & Record<string, unknown>) {
  const [isOpen, setIsOpen] = useControllableState({
    prop: open,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange,
  });
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const lastOutsideCloseRef = React.useRef<number>(0);
  const [contextPoint, setContextPoint] = React.useState<{ x: number; y: number } | null>(null);
  const runtime = React.useMemo<MenuRuntime>(
    () => ({
      open: isOpen,
      setOpen: setIsOpen,
      triggerRef,
      contextPoint,
      setContextPoint,
      lastOutsideCloseRef,
    }),
    [isOpen, setIsOpen, contextPoint, setContextPoint],
  );
  return (
    <MenuContext.Provider value={mode}>
      <MenuRuntimeContext.Provider value={runtime}>
        {}
        <RovingFocusProvider options={{ orientation: 'vertical', loop: true }}>
          <div data-mode={mode} {...(rest as React.HTMLAttributes<HTMLDivElement>)}>
            {children}
          </div>
        </RovingFocusProvider>
      </MenuRuntimeContext.Provider>
    </MenuContext.Provider>
  );
}

function MenuTrigger({
  className,
  asChild,
  children,
  ...rest
}: {
  className?: string;
  asChild?: boolean;
  children?: React.ReactNode;
} & Record<string, unknown>) {
  const mode = React.useContext(MenuContext);
  const runtime = useMenuRuntime('MenuTrigger');

  const fieldStyle = usePdsConfig().fieldStyle;
  const fieldClasses =
    asChild || mode !== 'dropdown' ? '' : fieldVariants({ size: 'sm', tone: fieldStyle });
  const classes = cn(fieldClasses, 'pds-menu-trigger', className);
  const triggerProps = {
    className: classes,
    ref: composeRefs(runtime.triggerRef, (rest as any).ref),
    'aria-haspopup': 'menu' as const,
    'aria-expanded': runtime.open,
    onClick: composeClick((rest as any).onClick, () => {
      if (mode === 'dropdown') {
        if (Date.now() - runtime.lastOutsideCloseRef.current < 350) return;
        runtime.setOpen((prev: boolean) => !prev);
        runtime.setContextPoint(null);
      }
    }),
    onContextMenu: composeClick((rest as any).onContextMenu, (event: React.MouseEvent) => {
      if (mode === 'context') {
        event.preventDefault();
        runtime.setContextPoint({ x: event.clientX, y: event.clientY });
        runtime.setOpen(true);
      }
    }),
  };
  if (asChild) {
    return (
      <Slot {...triggerProps} {...(rest as React.HTMLAttributes<HTMLElement>)}>
        {children}
      </Slot>
    );
  }
  return (
    <button type="button" {...triggerProps} {...(rest as React.HTMLAttributes<HTMLButtonElement>)}>
      {children}
    </button>
  );
}

const CONTENT_ANIMATION =
  'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2';

const MENU_CLOSE_ANIM_MS = 350;

function MenuContent({
  className,
  sideOffset = 4,
  align = 'start',
  wide = false,
  children,
  ...rest
}: {
  className?: string;
  sideOffset?: number;

  align?: 'start' | 'center' | 'end';

  wide?: boolean;
  children?: React.ReactNode;
} & Record<string, unknown>) {
  const mode = React.useContext(MenuContext);
  const runtime = useMenuRuntime('MenuContent');
  const portalContainer = useDevicePortal();
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const [presence, setPresence] = React.useState<'open' | 'closed' | 'absent'>('absent');
  const prevOpenRef = React.useRef(runtime.open);

  React.useEffect(() => {
    if (runtime.open) {
      setPresence('open');
      prevOpenRef.current = true;
    } else {
      setPresence((prev) => (prev === 'open' ? 'closed' : prev));
      prevOpenRef.current = false;
    }
  }, [runtime.open]);

  React.useEffect(() => {
    if (presence !== 'closed') return;
    const timer = window.setTimeout(() => setPresence('absent'), MENU_CLOSE_ANIM_MS);
    return () => window.clearTimeout(timer);
  }, [presence]);

  React.useLayoutEffect(() => {
    if (presence !== 'open') return;
    const content = contentRef.current;
    const anchor =
      mode === 'context' && runtime.contextPoint
        ? {
            left: runtime.contextPoint.x,
            top: runtime.contextPoint.y,
            right: runtime.contextPoint.x,
            bottom: runtime.contextPoint.y,
            width: 0,
            height: 0,
          }
        : runtime.triggerRef.current?.getBoundingClientRect();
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
    const side = 'bottom';

    if (wide && mode === 'dropdown' && anchor.width > 0) {
      content.style.width = String(anchor.width) + 'px';
    }
    const width = content.offsetWidth;
    const height = content.offsetHeight;
    let top = side === 'bottom' ? aBottom + sideOffset : aTop - sideOffset - height;
    let left =
      align === 'start'
        ? aLeft
        : align === 'end'
          ? aRight - width
          : aLeft + (anchor.width - width) / 2;

    const maxTop = viewHeight - height;
    if (top > maxTop) top = Math.max(0, maxTop);
    if (left < 0) left = 0;
    if (left + width > viewWidth) left = Math.max(0, viewWidth - width);

    const availableHeight =
      side === 'bottom' ? viewHeight - aBottom - sideOffset : aTop - sideOffset;
    const originX = align === 'start' ? 'left' : align === 'end' ? 'right' : 'center';
    const originY = side === 'bottom' ? 'top' : 'bottom';
    const prefix =
      mode === 'dropdown' ? '--pds-dropdown-menu-content' : '--pds-context-menu-content';
    content.style.position = 'fixed';
    content.style.top = String(top) + 'px';
    content.style.left = String(left) + 'px';

    content.style.setProperty(prefix + '-available-height', String(availableHeight) + 'px');
    content.style.setProperty(prefix + '-transform-origin', originX + ' ' + originY);
  }, [presence, mode, align, sideOffset, wide, runtime.contextPoint, runtime.triggerRef]);

  React.useEffect(() => {
    if (presence !== 'open') return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (contentRef.current?.contains(target)) return;
      if (runtime.triggerRef.current?.contains(target)) return;
      runtime.lastOutsideCloseRef.current = Date.now();
      runtime.setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        runtime.setOpen(false);
        runtime.triggerRef.current?.focus();
      }
    };

    const onBlur = () => {
      runtime.lastOutsideCloseRef.current = Date.now();
      runtime.setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('blur', onBlur);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('blur', onBlur);
    };
  }, [presence, runtime.setOpen, runtime.triggerRef]);

  if (presence === 'absent') return null;
  const containerProps = useRovingFocusContainer();
  const baseClass =
    mode === 'dropdown'
      ? 'z-50 max-h-[var(--pds-dropdown-menu-content-available-height)] min-w-[8rem] overflow-y-auto overflow-x-hidden p-1 pds-scrollbar pds-menu-content'
      : 'z-50 max-h-[var(--pds-context-menu-content-available-height)] min-w-[8rem] overflow-y-auto overflow-x-hidden p-1 pds-scrollbar pds-menu-content';
  const originClass =
    mode === 'dropdown'
      ? 'origin-[--pds-dropdown-menu-content-transform-origin]'
      : 'origin-[--pds-context-menu-content-transform-origin]';
  return (
    <SlotPortal
      container={portalContainer ?? (typeof document !== 'undefined' ? document.body : undefined)}
    >
      <div
        ref={contentRef}
        role="menu"
        data-state={presence === 'open' ? 'open' : 'closed'}
        data-side="bottom"
        data-orientation="vertical"
        data-wide={wide || undefined}
        tabIndex={containerProps.tabIndex}
        onFocus={containerProps.onFocus}
        onMouseDown={containerProps.onMouseDown}
        onBlur={containerProps.onBlur}
        className={cn(baseClass, CONTENT_ANIMATION, originClass, className)}
        {...(rest as React.HTMLAttributes<HTMLDivElement>)}
      >
        {children}
      </div>
    </SlotPortal>
  );
}

function SlotPortal({
  container,
  children,
}: {
  container: Element | undefined;
  children: React.ReactNode;
}) {
  if (!container || typeof document === 'undefined') return <>{children}</>;
  return createPortal(children, container);
}

const ITEM_BASE =
  'pds-menu-item relative flex cursor-default select-none items-center gap-2 px-3 py-1.5 data-[disabled]:pointer-events-none [&>svg]:size-[var(--dim-mmmm)] [&>svg]:shrink-0';

export type MenuItemFormat = 'label' | 'avatar-label-tags';

function MenuItem({
  className,
  inset,
  format,
  disabled,
  onSelect,
  children,
  ...rest
}: {
  className?: string;
  inset?: boolean;
  format?: MenuItemFormat;
  disabled?: boolean;
  onSelect?: () => void;
  children?: React.ReactNode;
} & Record<string, unknown>) {
  const runtime = useMenuRuntime('MenuItem');
  const classes = cn(ITEM_BASE, inset && 'pl-8', className);
  const { ref: rovingRef, rovingProps } = useRovingFocusItem(String(useMenuItemId()), {
    focusable: !disabled,
  });
  const handleKeyDown = composeEventHandlers(
    rovingProps.onKeyDown,
    (event: React.KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        if (!disabled) {
          onSelect?.();
          runtime.setOpen(false);
          runtime.triggerRef.current?.focus();
        }
      }
    },
  );
  return (
    <div
      ref={composeRefs(rovingRef, (rest as any).ref)}
      role="menuitem"
      data-format={format}
      data-disabled={disabled || undefined}
      aria-disabled={disabled || undefined}
      tabIndex={rovingProps.tabIndex}
      onMouseDown={rovingProps.onMouseDown}
      onFocus={rovingProps.onFocus}
      onKeyDown={handleKeyDown}
      onClick={() => {
        if (!disabled) {
          onSelect?.();
          runtime.setOpen(false);
          runtime.triggerRef.current?.focus();
        }
      }}
      className={classes}
      {...(rest as React.HTMLAttributes<HTMLDivElement>)}
    >
      {children}
    </div>
  );
}

let menuItemCounter = 0;
function useMenuItemId(): string {
  const [id] = React.useState(() => 'menu-item-' + ++menuItemCounter);
  return id;
}

const CHECK_ITEM_BASE =
  'pds-menu-item relative flex cursor-default select-none items-center py-1.5 pl-8 pr-3 data-[disabled]:pointer-events-none';

function ItemIndicator({ active, children }: { active: boolean; children: React.ReactNode }) {
  return active ? <>{children}</> : null;
}

type InteractiveProps = {
  checked?: boolean | 'indeterminate';
  onCheckedChange?: (checked: boolean) => void;
};
function MenuCheckboxItem({
  className,
  checked,
  onCheckedChange,
  disabled,
  children,
  ...rest
}: {
  className?: string;
  checked?: boolean | 'indeterminate';
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  children?: React.ReactNode;
} & Record<string, unknown>) {
  const runtime = useMenuRuntime('MenuCheckboxItem');
  const classes = cn(CHECK_ITEM_BASE, className);
  const { ref: rovingRef, rovingProps } = useRovingFocusItem(String(useMenuItemId()), {
    focusable: !disabled,
  });
  const toggle = () => {
    if (disabled) return;
    onCheckedChange?.(checked !== true);
    runtime.setOpen(false);
    runtime.triggerRef.current?.focus();
  };
  const handleKeyDown = composeEventHandlers(
    rovingProps.onKeyDown,
    (event: React.KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        toggle();
      }
    },
  );
  return (
    <div
      ref={composeRefs(rovingRef, (rest as any).ref)}
      role="menuitemcheckbox"
      aria-checked={checked === 'indeterminate' ? 'mixed' : checked === true}
      data-disabled={disabled || undefined}
      aria-disabled={disabled || undefined}
      tabIndex={rovingProps.tabIndex}
      onMouseDown={rovingProps.onMouseDown}
      onFocus={rovingProps.onFocus}
      onKeyDown={handleKeyDown}
      onClick={toggle}
      className={classes}
      {...(rest as React.HTMLAttributes<HTMLDivElement>)}
    >
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
        <ItemIndicator active={checked === true}>
          <Icon name="check" size="mini" />
        </ItemIndicator>
      </span>
      {children}
    </div>
  );
}

const MenuRadioGroupContext = React.createContext<{
  value?: string;
  onValueChange?: (value: string) => void;
}>({});
function MenuRadioGroup({
  value,
  onValueChange,
  children,
  ...rest
}: {
  value?: string;
  onValueChange?: (value: string) => void;
  children?: React.ReactNode;
} & Record<string, unknown>) {
  return (
    <MenuRadioGroupContext.Provider value={{ value, onValueChange }}>
      <div role="radiogroup" {...(rest as React.HTMLAttributes<HTMLDivElement>)}>
        {children}
      </div>
    </MenuRadioGroupContext.Provider>
  );
}

type RadioItemProps = { value?: string };
function MenuRadioItem({
  className,
  value,
  disabled,
  children,
  ...rest
}: {
  className?: string;
  value?: string;
  disabled?: boolean;
  children?: React.ReactNode;
} & RadioItemProps &
  Record<string, unknown>) {
  const runtime = useMenuRuntime('MenuRadioItem');
  const group = React.useContext(MenuRadioGroupContext);
  const classes = cn(CHECK_ITEM_BASE, className);
  const { ref: rovingRef, rovingProps } = useRovingFocusItem(String(useMenuItemId()), {
    focusable: !disabled,
  });
  const select = () => {
    if (disabled || value === undefined) return;
    group.onValueChange?.(value);
    runtime.setOpen(false);
    runtime.triggerRef.current?.focus();
  };
  const handleKeyDown = composeEventHandlers(
    rovingProps.onKeyDown,
    (event: React.KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        select();
      }
    },
  );
  return (
    <div
      ref={composeRefs(rovingRef, (rest as any).ref)}
      role="menuitemradio"
      aria-checked={value !== undefined && value === group.value}
      data-disabled={disabled || undefined}
      aria-disabled={disabled || undefined}
      tabIndex={rovingProps.tabIndex}
      onMouseDown={rovingProps.onMouseDown}
      onFocus={rovingProps.onFocus}
      onKeyDown={handleKeyDown}
      onClick={select}
      className={classes}
      {...(rest as React.HTMLAttributes<HTMLDivElement>)}
    >
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
        <ItemIndicator active={value !== undefined && value === group.value}>
          <Icon name="circle" className="fill-current size-2" />
        </ItemIndicator>
      </span>
      {children}
    </div>
  );
}

function MenuLabel({
  className,
  inset,
  children,
  ...rest
}: {
  className?: string;
  inset?: boolean;
  children?: React.ReactNode;
} & Record<string, unknown>) {
  const classes = cn('pds-menu-label px-3 py-1.5', inset && 'pl-8', className);
  return (
    <div
      role="presentation"
      className={classes}
      {...(rest as React.HTMLAttributes<HTMLDivElement>)}
    >
      {children}
    </div>
  );
}

function MenuSeparator({ className, ...rest }: { className?: string } & Record<string, unknown>) {
  return (
    <div
      role="separator"
      className={cn('pds-menu-separator -mx-1 my-1 h-px', className)}
      {...(rest as React.HTMLAttributes<HTMLDivElement>)}
    />
  );
}

function MenuShortcut({ className, ...rest }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn('ml-auto text-xs tracking-widest opacity-60', className)} {...rest} />;
}

const MenuSubContext = React.createContext<{
  open: boolean;
  setOpen: (next: boolean | ((prev: boolean) => boolean)) => void;
  triggerRef: React.RefObject<HTMLElement | null>;
}>({ open: false, setOpen: () => {}, triggerRef: { current: null } });

function MenuSub({ children }: { children?: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLElement | null>(null);
  return (
    <MenuSubContext.Provider value={{ open, setOpen, triggerRef }}>
      {children}
    </MenuSubContext.Provider>
  );
}

function MenuSubTrigger({
  className,
  inset,
  children,
  ...rest
}: {
  className?: string;
  inset?: boolean;
  children?: React.ReactNode;
} & Record<string, unknown>) {
  const sub = React.useContext(MenuSubContext);
  const classes = cn(
    'pds-menu-item pds-sub relative flex cursor-default select-none items-center gap-2 px-3 py-1.5 data-[disabled]:pointer-events-none [&>svg]:size-[var(--dim-mmmm)] [&>svg]:shrink-0',
    inset && 'pl-8',
    className,
  );
  const { ref: rovingRef, rovingProps } = useRovingFocusItem(String(useMenuItemId()), {
    focusable: true,
  });
  const openSub = () => {
    sub.setOpen(true);
  };
  const handleKeyDown = composeEventHandlers(
    rovingProps.onKeyDown,
    (event: React.KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        openSub();
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        sub.setOpen((prev: boolean) => !prev);
      }
    },
  );
  return (
    <div
      ref={composeRefs(rovingRef, sub.triggerRef, (rest as any).ref)}
      role="menuitem"
      data-state={sub.open ? 'open' : 'closed'}
      aria-haspopup="menu"
      aria-expanded={sub.open}
      tabIndex={rovingProps.tabIndex}
      onMouseDown={rovingProps.onMouseDown}
      onFocus={rovingProps.onFocus}
      onKeyDown={handleKeyDown}
      onClick={() => sub.setOpen((prev: boolean) => !prev)}
      className={classes}
      {...(rest as React.HTMLAttributes<HTMLDivElement>)}
    >
      {children}
      <Icon name="chevron-right" size="mini" className="ml-auto" />
    </div>
  );
}

function MenuSubContent({
  className,
  children,
  ...rest
}: {
  className?: string;
  children?: React.ReactNode;
} & Record<string, unknown>) {
  const sub = React.useContext(MenuSubContext);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  React.useLayoutEffect(() => {
    if (!sub.open) return;
    const content = contentRef.current;
    const trigger = sub.triggerRef.current;
    if (!content || !trigger) return;
    const rect = trigger.getBoundingClientRect();
    content.style.position = 'fixed';
    content.style.top =
      String(Math.min(rect.top, window.innerHeight - content.offsetHeight)) + 'px';
    content.style.left = String(rect.right + 4) + 'px';
    content.style.setProperty('--pds-dropdown-menu-content-transform-origin', 'left top');
    content.style.setProperty('--pds-context-menu-content-transform-origin', 'left top');
  }, [sub.open, sub.triggerRef]);
  if (!sub.open) return null;
  const containerProps = useRovingFocusContainer();
  return (
    <SlotPortal container={useDevicePortal()}>
      <div
        ref={contentRef}
        role="menu"
        data-state="open"
        data-side="right"
        tabIndex={containerProps.tabIndex}
        onFocus={containerProps.onFocus}
        onMouseDown={containerProps.onMouseDown}
        onBlur={containerProps.onBlur}
        className={cn(
          'z-50 min-w-[8rem] overflow-hidden p-1 pds-menu-sub-content',
          CONTENT_ANIMATION,
          'origin-[--pds-dropdown-menu-content-transform-origin]',
          className,
        )}
        {...(rest as React.HTMLAttributes<HTMLDivElement>)}
      >
        {children}
      </div>
    </SlotPortal>
  );
}

export const Menu = Object.assign(MenuRoot, {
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
  SubContent: MenuSubContent,
});
