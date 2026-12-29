'use client';

import * as React from 'react';
import { Icon } from './icon';

import { cn } from '../../lib/utils';
import { usePdsConfig } from '../../config';
import { fieldVariants } from './field';
import './command.css';
import './menu.css';
import './menu-list.css';
import './scrollbar.css';
import { Dialog, DialogContent } from './dialog';

type DialogProps = React.ComponentProps<typeof Dialog>;

interface CommandItemMeta {
  value: string;
  disabled: boolean;
  groupId: string | null;
}

interface CommandCtxValue {
  search: string;
  setSearch: (value: string) => void;
  listId: string;
  registerItem: (id: string, meta: CommandItemMeta) => void;
  unregisterItem: (id: string) => void;
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  orderedVisible: string[];
  select: (id: string) => void;
  isVisible: (id: string) => boolean;
  visibleCount: number;
  groupHasVisible: (groupId: string) => boolean;
}

const CommandContext = React.createContext<CommandCtxValue | null>(null);
const GroupContext = React.createContext<string | null>(null);

function useCommandCtx(): CommandCtxValue {
  const ctx = React.useContext(CommandContext);
  if (!ctx) throw new Error('useCommandCtx must be used within a Command');
  return ctx;
}

function textOf(node: React.ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (React.isValidElement(node))
    return textOf((node.props as { children?: React.ReactNode }).children);
  return '';
}

const Command = React.forwardRef<
  HTMLDivElement,
  {
    className?: string;
    onSelect?: (value: string) => void;
    children?: React.ReactNode;
  }
>(({ className, onSelect, children }, ref) => {
  const [search, setSearchState] = React.useState('');
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [tick, setTick] = React.useState(0);
  const itemsRef = React.useRef(new Map<string, CommandItemMeta>());
  const listId = React.useId();
  const onSelectRef = React.useRef(onSelect);
  React.useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  const setSearch = React.useCallback((value: string) => {
    setSearchState(value);
    setSelectedId(null);
  }, []);

  const registerItem = React.useCallback((id: string, meta: CommandItemMeta) => {
    itemsRef.current.set(id, meta);
    setTick((t) => t + 1);
  }, []);
  const unregisterItem = React.useCallback((id: string) => {
    itemsRef.current.delete(id);
    setTick((t) => t + 1);
  }, []);

  const { visibleIds, orderedVisible, visibleCount } = React.useMemo(() => {
    const visible = new Set<string>();
    const ordered: string[] = [];
    const needle = search.trim().toLowerCase();
    for (const [id, meta] of itemsRef.current) {
      if (needle === '' || meta.value.toLowerCase().includes(needle)) {
        visible.add(id);
        ordered.push(id);
      }
    }
    return { visibleIds: visible, orderedVisible: ordered, visibleCount: visible.size };
  }, [search, tick]);

  const groupHasVisible = React.useCallback(
    (groupId: string) => {
      for (const [id, meta] of itemsRef.current) {
        if (meta.groupId === groupId && visibleIds.has(id)) return true;
      }
      return false;
    },
    [visibleIds],
  );

  const select = React.useCallback((id: string) => {
    const meta = itemsRef.current.get(id);
    if (meta && !meta.disabled) {
      onSelectRef.current?.(meta.value);
      setSelectedId(null);
    }
  }, []);

  const ctx: CommandCtxValue = {
    search,
    setSearch,
    listId,
    registerItem,
    unregisterItem,
    selectedId,
    setSelectedId,
    orderedVisible,
    select,
    isVisible: (id) => visibleIds.has(id),
    visibleCount,
    groupHasVisible,
  };

  return (
    <CommandContext.Provider value={ctx}>
      <div
        ref={ref}
        data-slot="command"
        className={cn('flex w-full flex-col overflow-hidden pds-menu-content', className)}
      >
        {children}
      </div>
    </CommandContext.Provider>
  );
});
Command.displayName = 'Command';

const CommandDialog = ({ children, ...props }: DialogProps) => {
  return (
    <Dialog {...props}>
      <DialogContent className="overflow-hidden p-0">
        {}
        <Command className="h-full">{children}</Command>
      </DialogContent>
    </Dialog>
  );
};

const CommandInput = React.forwardRef<
  HTMLInputElement,
  Omit<React.ComponentPropsWithoutRef<'input'>, 'size'> & {
    size?: 'sm' | 'lg';
    onValueChange?: (value: string) => void;
  }
>(({ className, size = 'sm', onValueChange, onChange, ...props }, ref) => {
  const { fieldStyle } = usePdsConfig();
  const { search, setSearch, listId, selectedId, setSelectedId, orderedVisible, select } =
    useCommandCtx();
  return (
    <div
      className={cn(fieldVariants({ size, tone: fieldStyle }), 'pds-command__row', className)}
      cmdk-input-wrapper=""
    >
      <Icon name="search" size="mini" className="pds-command__icon" aria-hidden />
      <input
        ref={ref}
        type="text"
        className="pds-field__input"
        role="combobox"
        aria-expanded={search !== ''}
        aria-controls={listId}
        aria-activedescendant={selectedId ?? undefined}
        onChange={(event) => {
          setSearch(event.target.value);
          onValueChange?.(event.target.value);
          onChange?.(event);
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const index = orderedVisible.indexOf(selectedId ?? '');
            const next =
              event.key === 'ArrowDown'
                ? index === -1
                  ? 0
                  : index + 1
                : index === -1
                  ? orderedVisible.length - 1
                  : index - 1;
            if (next >= 0 && next < orderedVisible.length) setSelectedId(orderedVisible[next]);
          } else if (event.key === 'Enter' && selectedId) {
            event.preventDefault();
            select(selectedId);
          }
        }}
        {...props}
      />
    </div>
  );
});
CommandInput.displayName = 'CommandInput';

const CommandList = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { listId } = useCommandCtx();
    return (
      <div
        ref={ref}
        role="listbox"
        id={listId}
        className={cn('max-h-[300px] pds-scrollbar overflow-y-auto overflow-x-hidden', className)}
        {...props}
      />
    );
  },
);
CommandList.displayName = 'CommandList';

const CommandEmpty = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  (props, ref) => {
    const { visibleCount } = useCommandCtx();
    if (visibleCount !== 0) return null;
    return <div ref={ref} className="py-6 text-center text-sm" {...props} />;
  },
);
CommandEmpty.displayName = 'CommandEmpty';

const CommandGroup = React.forwardRef<
  HTMLDivElement,
  {
    heading?: string;
    className?: string;
    children?: React.ReactNode;
  }
>(({ heading, className, children }, ref) => {
  const { groupHasVisible } = useCommandCtx();
  const groupId = React.useId();

  const visible = groupHasVisible(groupId);
  return (
    <GroupContext.Provider value={groupId}>
      <div
        ref={ref}
        className={cn(
          'overflow-hidden p-1 text-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground',
          className,
        )}
      >
        {heading && visible ? <div cmdk-group-heading="">{heading}</div> : null}
        {children}
      </div>
    </GroupContext.Provider>
  );
});
CommandGroup.displayName = 'CommandGroup';

const CommandSeparator = React.forwardRef<HTMLHRElement, React.HTMLAttributes<HTMLHRElement>>(
  ({ className, ...props }, ref) => (
    <hr ref={ref} className={cn('pds-menu-separator -mx-1 my-1 h-px', className)} {...props} />
  ),
);
CommandSeparator.displayName = 'CommandSeparator';

const CommandItem = React.forwardRef<
  HTMLDivElement,
  {
    disabled?: boolean;
    onSelect?: (value: string) => void;
    value?: string;
    className?: string;
    children?: React.ReactNode;
  }
>(({ disabled = false, onSelect, value, className, children }, ref) => {
  const { registerItem, unregisterItem, isVisible, selectedId, setSelectedId, select } =
    useCommandCtx();
  const groupId = React.useContext(GroupContext);
  const id = React.useId();
  const label = value ?? textOf(children);

  React.useLayoutEffect(() => {
    registerItem(id, { value: label, disabled, groupId });
    return () => unregisterItem(id);
  }, [id, label, disabled, groupId]);

  if (!isVisible(id)) return null;

  return (
    <div
      ref={ref}
      id={id}
      role="option"
      aria-selected={selectedId === id}
      aria-disabled={disabled}
      data-disabled={disabled}
      className={cn(
        'pds-menu-item pds-list-item relative flex cursor-default select-none items-center gap-2 px-3 py-1.5 outline-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-[var(--dim-mmmm)] [&_svg]:shrink-0',
        className,
      )}
      onClick={() => {
        if (disabled) return;
        setSelectedId(id);
        onSelect?.(label);
        select(id);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && !disabled) {
          event.preventDefault();
          select(id);
        }
      }}
    >
      {children}
    </div>
  );
});
CommandItem.displayName = 'CommandItem';

const CommandShortcut = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      className={cn('ml-auto text-xs tracking-widest text-muted-foreground', className)}
      {...props}
    />
  );
};
CommandShortcut.displayName = 'CommandShortcut';

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
};
