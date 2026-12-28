import * as React from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronRight, Circle } from 'lucide-react';

import { cn } from '../../lib/utils';

import { type MenuItemFormat } from './menu';

import {
  RovingFocusProvider,
  useRovingFocusItem,
  composeEventHandlers,
} from '../../lib/roving-focus';

import './menu-list.css';
import './menu.css';
import './scrollbar.css';

const MenubarRootContext = React.createContext<{
  activeMenuId: string | null;
  setActiveMenuId: (next: string | null | ((prev: string | null) => string | null)) => void;
  lastOutsideCloseRef: React.RefObject<{ time: number; menuId: string } | null>;
}>({ activeMenuId: null, setActiveMenuId: () => {}, lastOutsideCloseRef: { current: null } });
const MenubarMenuContext = React.createContext<{
  id: string;
  triggerRef: React.RefObject<HTMLElement | null>;
}>({ id: '', triggerRef: { current: null } });
const MenubarRadioGroupContext = React.createContext<{
  value?: string;
  onValueChange?: (value: string) => void;
}>({});

let menubarCounter = 0;
function useMenubarId(): string {
  const [id] = React.useState(() => 'menubar-menu-' + ++menubarCounter);
  return id;
}

let menubarItemCounter = 0;
function useMenubarItemId(): string {
  const [id] = React.useState(() => 'menubar-item-' + ++menubarItemCounter);
  return id;
}

function composeRefs(...refs: any[]) {
  return (node: any) => {
    refs.forEach((ref) => {
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    });
  };
}

function MenubarMenu({ children }: { children?: React.ReactNode }) {
  const id = useMenubarId();
  const triggerRef = React.useRef<HTMLElement | null>(null);
  return (
    <MenubarMenuContext.Provider value={{ id, triggerRef }}>{children}</MenubarMenuContext.Provider>
  );
}

function MenubarGroup({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}

function MenubarPortal({ children }: { children?: React.ReactNode }) {
  if (typeof document === 'undefined') return <>{children}</>;
  return createPortal(children, document.body);
}

const Menubar = React.forwardRef<
  HTMLDivElement,
  { className?: string; children?: React.ReactNode } & Record<string, unknown>
>((props: { className?: string; children?: React.ReactNode } & Record<string, unknown>, ref) => {
  const { className, children, ...rest } = props;
  const [activeMenuId, setActiveMenuId] = React.useState<string | null>(null);
  const lastOutsideCloseRef = React.useRef<{ time: number; menuId: string } | null>(null);
  return (
    <MenubarRootContext.Provider value={{ activeMenuId, setActiveMenuId, lastOutsideCloseRef }}>
      <RovingFocusProvider options={{ orientation: 'horizontal', loop: true }}>
        <div
          ref={ref}
          className={cn(
            'flex h-9 items-center space-x-1 rounded-md pds-menubar p-1 shadow-sm',
            className,
          )}
          {...(rest as React.HTMLAttributes<HTMLDivElement>)}
        >
          {children}
        </div>
      </RovingFocusProvider>
    </MenubarRootContext.Provider>
  );
});
Menubar.displayName = 'Menubar';

const MenubarTrigger = React.forwardRef<
  HTMLButtonElement,
  { className?: string; children?: React.ReactNode } & Record<string, unknown>
>((props: { className?: string; children?: React.ReactNode } & Record<string, unknown>, ref) => {
  const { className, children, ...rest } = props;
  const menu = React.useContext(MenubarMenuContext);
  const root = React.useContext(MenubarRootContext);
  const classes = cn(
    'flex cursor-default select-none items-center rounded-sm px-3 py-1 text-sm font-medium outline-none pds-list-item',
    className,
  );
  const { ref: rovingRef, rovingProps } = useRovingFocusItem(menu.id, { focusable: true });
  const isActive = root.activeMenuId === menu.id;
  const handleKeyDown = composeEventHandlers(
    rovingProps.onKeyDown,
    (event: React.KeyboardEvent) => {
      if (event.key === 'ArrowDown' || event.key === 'Enter') {
        event.preventDefault();
        root.setActiveMenuId(menu.id);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        root.setActiveMenuId(null);
      }
    },
  );
  return (
    <button
      type="button"
      ref={composeRefs(rovingRef, menu.triggerRef, ref)}
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded={isActive}
      data-state={isActive ? 'open' : 'closed'}
      tabIndex={rovingProps.tabIndex}
      onMouseDown={rovingProps.onMouseDown}
      onFocus={rovingProps.onFocus}
      onKeyDown={handleKeyDown}
      onClick={() => {
        const stamp = root.lastOutsideCloseRef.current;
        if (stamp && stamp.menuId === menu.id && Date.now() - stamp.time < 350) return;
        root.setActiveMenuId((prev: string | null) => (prev === menu.id ? null : menu.id));
      }}
      className={classes}
      {...(rest as React.HTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  );
});
MenubarTrigger.displayName = 'MenubarTrigger';

const MenubarSubContext = React.createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLDivElement | null>;
}>({ open: false, setOpen: () => {}, triggerRef: { current: null } });

const MenubarSubTrigger = React.forwardRef<
  HTMLDivElement,
  { className?: string; inset?: boolean; children?: React.ReactNode } & Record<string, unknown>
>(
  (
    props: { className?: string; inset?: boolean; children?: React.ReactNode } & Record<
      string,
      unknown
    >,
    ref,
  ) => {
    const { className, inset, children, ...rest } = props;
    const sub = React.useContext(MenubarSubContext);
    const classes = cn(
      'pds-menu-item pds-sub flex cursor-default select-none items-center gap-2 px-3 py-1.5 [&_svg]:pointer-events-none [&_svg]:size-[var(--dim-mmmm)]',
      inset && 'pl-8',
      className,
    );
    return (
      <div
        role="menuitem"
        ref={composeRefs(sub.triggerRef, ref)}
        data-state={sub.open ? 'open' : 'closed'}
        aria-haspopup="menu"
        aria-expanded={sub.open}
        onMouseEnter={() => sub.setOpen(true)}
        onClick={() => sub.setOpen(true)}
        className={classes}
        {...(rest as React.HTMLAttributes<HTMLDivElement>)}
      >
        {children}
        <ChevronRight className="ml-auto size-[var(--dim-mmmm)]" />
      </div>
    );
  },
);
MenubarSubTrigger.displayName = 'MenubarSubTrigger';

const MENUBAR_SUBCONTENT_CLASS =
  'z-50 min-w-[8rem] overflow-hidden p-1 pds-menu-sub-content pds-menubar-content data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-[--pds-menubar-content-transform-origin]';

const MenubarSubContent = React.forwardRef<
  HTMLDivElement,
  { className?: string; children?: React.ReactNode } & Record<string, unknown>
>((props: { className?: string; children?: React.ReactNode } & Record<string, unknown>, ref) => {
  const { className, children, ...rest } = props;
  const sub = React.useContext(MenubarSubContext);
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
    content.style.setProperty('--pds-menubar-content-transform-origin', 'left top');
  }, [sub.open, sub.triggerRef]);
  if (!sub.open) return null;
  return (
    <MenubarPortal>
      <div
        ref={composeRefs(contentRef, ref)}
        role="menu"
        data-state="open"
        data-side="right"
        className={cn(MENUBAR_SUBCONTENT_CLASS, className)}
        {...(rest as React.HTMLAttributes<HTMLDivElement>)}
      >
        {children}
      </div>
    </MenubarPortal>
  );
});
MenubarSubContent.displayName = 'MenubarSubContent';

function MenubarSub({ children }: { children?: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLDivElement | null>(null);
  return (
    <MenubarSubContext.Provider value={{ open, setOpen, triggerRef }}>
      <div data-slot="menubar-sub">{children}</div>
    </MenubarSubContext.Provider>
  );
}
MenubarSub.displayName = 'MenubarSub';

const MENUBAR_CONTENT_CLASS =
  'z-50 max-h-[var(--pds-menubar-content-available-height)] min-w-[8rem] overflow-y-auto overflow-x-hidden p-1 pds-scrollbar pds-menu-content pds-menubar-content data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-[--pds-menubar-content-transform-origin]';

const MenubarContent = React.forwardRef<
  HTMLDivElement,
  {
    className?: string;
    align?: 'start' | 'center' | 'end';
    alignOffset?: number;
    sideOffset?: number;
    children?: React.ReactNode;
  } & Record<string, unknown>
>(
  (
    props: {
      className?: string;
      align?: 'start' | 'center' | 'end';
      alignOffset?: number;
      sideOffset?: number;
      children?: React.ReactNode;
    } & Record<string, unknown>,
    ref,
  ) => {
    const {
      className,
      align = 'start',
      alignOffset = -4,
      sideOffset = 8,
      children,
      ...rest
    } = props;
    const menu = React.useContext(MenubarMenuContext);
    const root = React.useContext(MenubarRootContext);
    const contentRef = React.useRef<HTMLDivElement | null>(null);
    const isActive = root.activeMenuId === menu.id;

    React.useLayoutEffect(() => {
      if (!isActive) return;
      const content = contentRef.current;
      const trigger = menu.triggerRef.current;
      if (!content || !trigger) return;
      const rect = trigger.getBoundingClientRect();
      const side = 'bottom';
      const width = content.offsetWidth;
      let top = rect.bottom + sideOffset;
      let left =
        align === 'start'
          ? rect.left + alignOffset
          : align === 'end'
            ? rect.right - width + alignOffset
            : rect.left + (rect.width - width) / 2;
      const maxTop = window.innerHeight - content.offsetHeight;
      if (top > maxTop) top = Math.max(0, maxTop);
      if (left < 0) left = 0;
      if (left + width > window.innerWidth) left = Math.max(0, window.innerWidth - width);
      const availableHeight = window.innerHeight - rect.bottom - sideOffset;
      const originX = align === 'start' ? 'left' : align === 'end' ? 'right' : 'center';
      content.style.position = 'fixed';
      content.style.top = String(top) + 'px';
      content.style.left = String(left) + 'px';
      content.style.setProperty(
        '--pds-menubar-content-available-height',
        String(availableHeight) + 'px',
      );
      content.style.setProperty('--pds-menubar-content-transform-origin', originX + ' top');
    }, [isActive, align, alignOffset, sideOffset, menu.triggerRef]);

    React.useEffect(() => {
      if (!isActive) return;
      const onPointerDown = (event: PointerEvent) => {
        const target = event.target as Node;
        if (contentRef.current?.contains(target)) return;
        if (menu.triggerRef.current?.contains(target)) return;
        root.lastOutsideCloseRef.current = { time: Date.now(), menuId: menu.id };
        root.setActiveMenuId(null);
      };
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          root.setActiveMenuId(null);
          menu.triggerRef.current?.focus();
        }
      };
      document.addEventListener('pointerdown', onPointerDown);
      document.addEventListener('keydown', onKeyDown);
      return () => {
        document.removeEventListener('pointerdown', onPointerDown);
        document.removeEventListener('keydown', onKeyDown);
      };
    }, [isActive, root.setActiveMenuId, menu.triggerRef]);

    if (!isActive) return null;
    return (
      <MenubarPortal>
        <div
          ref={composeRefs(contentRef, ref)}
          role="menu"
          data-state="open"
          data-side="bottom"
          tabIndex={0}
          className={cn(MENUBAR_CONTENT_CLASS, className)}
          {...(rest as React.HTMLAttributes<HTMLDivElement>)}
        >
          {children}
        </div>
      </MenubarPortal>
    );
  },
);
MenubarContent.displayName = 'MenubarContent';

const MenubarItem = React.forwardRef<
  HTMLDivElement,
  {
    className?: string;
    inset?: boolean;
    format?: MenuItemFormat;
    selected?: boolean;
    disabled?: boolean;
    onSelect?: () => void;
    children?: React.ReactNode;
  } & Record<string, unknown>
>(
  (
    props: {
      className?: string;
      inset?: boolean;
      format?: MenuItemFormat;
      selected?: boolean;
      disabled?: boolean;
      onSelect?: () => void;
      children?: React.ReactNode;
    } & Record<string, unknown>,
    ref,
  ) => {
    const { className, inset, format, selected, disabled, onSelect, children, ...rest } = props;
    const root = React.useContext(MenubarRootContext);
    const menu = React.useContext(MenubarMenuContext);
    const classes = cn(
      'pds-menu-item relative flex cursor-default select-none items-center gap-2 px-3 py-1.5 data-[disabled]:pointer-events-none [&>svg]:size-[var(--dim-mmmm)] [&>svg]:shrink-0',
      inset && 'pl-8',
      className,
    );
    const { ref: rovingRef, rovingProps } = useRovingFocusItem(useMenubarItemId(), {
      focusable: !disabled,
    });
    const activate = () => {
      if (disabled) return;
      onSelect?.();
      root.setActiveMenuId(null);
      menu.triggerRef.current?.focus();
    };
    const handleKeyDown = composeEventHandlers(
      rovingProps.onKeyDown,
      (event: React.KeyboardEvent) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          activate();
        }
      },
    );
    return (
      <div
        ref={composeRefs(rovingRef, ref)}
        role="menuitem"
        data-format={format}
        data-selected={selected || undefined}
        data-disabled={disabled || undefined}
        aria-disabled={disabled || undefined}
        tabIndex={rovingProps.tabIndex}
        onMouseDown={rovingProps.onMouseDown}
        onFocus={rovingProps.onFocus}
        onKeyDown={handleKeyDown}
        onClick={activate}
        className={classes}
        {...(rest as React.HTMLAttributes<HTMLDivElement>)}
      >
        {children}
      </div>
    );
  },
);
MenubarItem.displayName = 'MenubarItem';

const MenubarCheckboxItem = React.forwardRef<
  HTMLDivElement,
  {
    className?: string;
    checked?: boolean | 'indeterminate';
    onCheckedChange?: (checked: boolean) => void;
    disabled?: boolean;
    children?: React.ReactNode;
  } & Record<string, unknown>
>(
  (
    props: {
      className?: string;
      checked?: boolean | 'indeterminate';
      onCheckedChange?: (checked: boolean) => void;
      disabled?: boolean;
      children?: React.ReactNode;
    } & Record<string, unknown>,
    ref,
  ) => {
    const { className, checked, onCheckedChange, disabled, children, ...rest } = props;
    const root = React.useContext(MenubarRootContext);
    const menu = React.useContext(MenubarMenuContext);
    const classes = cn(
      'pds-menu-item relative flex cursor-default select-none items-center py-1.5 pl-8 pr-3 data-[disabled]:pointer-events-none',
      className,
    );
    const { ref: rovingRef, rovingProps } = useRovingFocusItem(useMenubarItemId(), {
      focusable: !disabled,
    });
    const toggle = () => {
      if (disabled) return;
      onCheckedChange?.(checked !== true);
      root.setActiveMenuId(null);
      menu.triggerRef.current?.focus();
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
        ref={composeRefs(rovingRef, ref)}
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
          {checked === true ? <Check className="size-[var(--dim-mmmm)]" /> : null}
        </span>
        {children}
      </div>
    );
  },
);
MenubarCheckboxItem.displayName = 'MenubarCheckboxItem';

function MenubarRadioGroup({
  value,
  onValueChange,
  children,
}: {
  value?: string;
  onValueChange?: (value: string) => void;
  children?: React.ReactNode;
}) {
  return (
    <MenubarRadioGroupContext.Provider value={{ value, onValueChange }}>
      {children}
    </MenubarRadioGroupContext.Provider>
  );
}
MenubarRadioGroup.displayName = 'MenubarRadioGroup';

const MenubarRadioItem = React.forwardRef<
  HTMLDivElement,
  {
    className?: string;
    value?: string;
    disabled?: boolean;
    children?: React.ReactNode;
  } & Record<string, unknown>
>(
  (
    props: {
      className?: string;
      value?: string;
      disabled?: boolean;
      children?: React.ReactNode;
    } & Record<string, unknown>,
    ref,
  ) => {
    const { className, value, disabled, children, ...rest } = props;
    const root = React.useContext(MenubarRootContext);
    const menu = React.useContext(MenubarMenuContext);
    const group = React.useContext(MenubarRadioGroupContext);
    const classes = cn(
      'pds-menu-item relative flex cursor-default select-none items-center py-1.5 pl-8 pr-3 data-[disabled]:pointer-events-none',
      className,
    );
    const { ref: rovingRef, rovingProps } = useRovingFocusItem(useMenubarItemId(), {
      focusable: !disabled,
    });
    const select = () => {
      if (disabled || value === undefined) return;
      group.onValueChange?.(value);
      root.setActiveMenuId(null);
      menu.triggerRef.current?.focus();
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
        ref={composeRefs(rovingRef, ref)}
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
          {value !== undefined && value === group.value ? (
            <Circle className="size-[var(--dim-mmmm)] fill-current" />
          ) : null}
        </span>
        {children}
      </div>
    );
  },
);
MenubarRadioItem.displayName = 'MenubarRadioItem';

const MenubarLabel = React.forwardRef<
  HTMLDivElement,
  { className?: string; inset?: boolean; children?: React.ReactNode } & Record<string, unknown>
>(
  (
    props: { className?: string; inset?: boolean; children?: React.ReactNode } & Record<
      string,
      unknown
    >,
    ref,
  ) => {
    const { className, inset, children, ...rest } = props;
    const classes = cn('pds-menu-label px-3 py-1.5', inset && 'pl-8', className);
    return (
      <div
        ref={ref}
        role="presentation"
        className={classes}
        {...(rest as React.HTMLAttributes<HTMLDivElement>)}
      >
        {children}
      </div>
    );
  },
);
MenubarLabel.displayName = 'MenubarLabel';

const MenubarSeparator = React.forwardRef<
  HTMLDivElement,
  { className?: string } & Record<string, unknown>
>((props: { className?: string } & Record<string, unknown>, ref) => {
  const { className, ...rest } = props;
  return (
    <div
      ref={ref}
      role="separator"
      className={cn('pds-menu-separator -mx-1 my-1 h-px', className)}
      {...(rest as React.HTMLAttributes<HTMLDivElement>)}
    />
  );
});
MenubarSeparator.displayName = 'MenubarSeparator';

function MenubarShortcut({ className, ...rest }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn('ml-auto text-xs tracking-widest opacity-60', className)} {...rest} />;
}
MenubarShortcut.displayname = 'MenubarShortcut';

export {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarSeparator,
  MenubarLabel,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarPortal,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarGroup,
  MenubarSub,
  MenubarShortcut,
};
