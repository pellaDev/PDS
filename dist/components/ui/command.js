"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Icon } from "./icon";
import { cn } from "../../lib/utils";
import { usePdsConfig } from "../../config";
import { fieldVariants } from "./field";
import "./command.css";
import "./menu.css";
import "./menu-list.css";
import "./scrollbar.css";
import { Dialog, DialogContent } from "./dialog";
const CommandContext = React.createContext(null);
const GroupContext = React.createContext(null);
function useCommandCtx() {
  const ctx = React.useContext(CommandContext);
  if (!ctx) throw new Error("useCommandCtx must be used within a Command");
  return ctx;
}
function textOf(node) {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (React.isValidElement(node))
    return textOf(node.props.children);
  return "";
}
const Command = React.forwardRef(({ className, onSelect, children }, ref) => {
  const [search, setSearchState] = React.useState("");
  const [selectedId, setSelectedId] = React.useState(null);
  const [tick, setTick] = React.useState(0);
  const itemsRef = React.useRef(/* @__PURE__ */ new Map());
  const listId = React.useId();
  const onSelectRef = React.useRef(onSelect);
  React.useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);
  const setSearch = React.useCallback((value) => {
    setSearchState(value);
    setSelectedId(null);
  }, []);
  const registerItem = React.useCallback((id, meta) => {
    itemsRef.current.set(id, meta);
    setTick((t) => t + 1);
  }, []);
  const unregisterItem = React.useCallback((id) => {
    itemsRef.current.delete(id);
    setTick((t) => t + 1);
  }, []);
  const { visibleIds, orderedVisible, visibleCount } = React.useMemo(() => {
    const visible = /* @__PURE__ */ new Set();
    const ordered = [];
    const needle = search.trim().toLowerCase();
    for (const [id, meta] of itemsRef.current) {
      if (needle === "" || meta.value.toLowerCase().includes(needle)) {
        visible.add(id);
        ordered.push(id);
      }
    }
    return { visibleIds: visible, orderedVisible: ordered, visibleCount: visible.size };
  }, [search, tick]);
  const groupHasVisible = React.useCallback(
    (groupId) => {
      for (const [id, meta] of itemsRef.current) {
        if (meta.groupId === groupId && visibleIds.has(id)) return true;
      }
      return false;
    },
    [visibleIds]
  );
  const select = React.useCallback((id) => {
    const meta = itemsRef.current.get(id);
    if (meta && !meta.disabled) {
      onSelectRef.current?.(meta.value);
      setSelectedId(null);
    }
  }, []);
  const ctx = {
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
    groupHasVisible
  };
  return /* @__PURE__ */ jsx(CommandContext.Provider, { value: ctx, children: /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      "data-slot": "command",
      className: cn("flex w-full flex-col overflow-hidden pds-menu-content", className),
      children
    }
  ) });
});
Command.displayName = "Command";
const CommandDialog = ({ children, ...props }) => {
  return /* @__PURE__ */ jsx(Dialog, { ...props, children: /* @__PURE__ */ jsx(DialogContent, { className: "overflow-hidden p-0", children: /* @__PURE__ */ jsx(Command, { className: "h-full", children }) }) });
};
const CommandInput = React.forwardRef(({ className, size = "sm", onValueChange, onChange, ...props }, ref) => {
  const { fieldStyle } = usePdsConfig();
  const { search, setSearch, listId, selectedId, setSelectedId, orderedVisible, select } = useCommandCtx();
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(fieldVariants({ size, tone: fieldStyle }), "pds-command__row", className),
      "cmdk-input-wrapper": "",
      children: [
        /* @__PURE__ */ jsx(Icon, { name: "search", size: "mini", className: "pds-command__icon", "aria-hidden": true }),
        /* @__PURE__ */ jsx(
          "input",
          {
            ref,
            type: "text",
            className: "pds-field__input",
            role: "combobox",
            "aria-expanded": search !== "",
            "aria-controls": listId,
            "aria-activedescendant": selectedId ?? void 0,
            onChange: (event) => {
              setSearch(event.target.value);
              onValueChange?.(event.target.value);
              onChange?.(event);
            },
            onKeyDown: (event) => {
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                const index = orderedVisible.indexOf(selectedId ?? "");
                const next = event.key === "ArrowDown" ? index === -1 ? 0 : index + 1 : index === -1 ? orderedVisible.length - 1 : index - 1;
                if (next >= 0 && next < orderedVisible.length) setSelectedId(orderedVisible[next]);
              } else if (event.key === "Enter" && selectedId) {
                event.preventDefault();
                select(selectedId);
              }
            },
            ...props
          }
        )
      ]
    }
  );
});
CommandInput.displayName = "CommandInput";
const CommandList = React.forwardRef(
  ({ className, ...props }, ref) => {
    const { listId } = useCommandCtx();
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref,
        role: "listbox",
        id: listId,
        className: cn("max-h-[300px] pds-scrollbar overflow-y-auto overflow-x-hidden", className),
        ...props
      }
    );
  }
);
CommandList.displayName = "CommandList";
const CommandEmpty = React.forwardRef(
  (props, ref) => {
    const { visibleCount } = useCommandCtx();
    if (visibleCount !== 0) return null;
    return /* @__PURE__ */ jsx("div", { ref, className: "py-6 text-center text-sm", ...props });
  }
);
CommandEmpty.displayName = "CommandEmpty";
const CommandGroup = React.forwardRef(({ heading, className, children }, ref) => {
  const { groupHasVisible } = useCommandCtx();
  const groupId = React.useId();
  const visible = groupHasVisible(groupId);
  return /* @__PURE__ */ jsx(GroupContext.Provider, { value: groupId, children: /* @__PURE__ */ jsxs(
    "div",
    {
      ref,
      className: cn(
        "overflow-hidden p-1 text-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground",
        className
      ),
      children: [
        heading && visible ? /* @__PURE__ */ jsx("div", { "cmdk-group-heading": "", children: heading }) : null,
        children
      ]
    }
  ) });
});
CommandGroup.displayName = "CommandGroup";
const CommandSeparator = React.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx("hr", { ref, className: cn("pds-menu-separator -mx-1 my-1 h-px", className), ...props })
);
CommandSeparator.displayName = "CommandSeparator";
const CommandItem = React.forwardRef(({ disabled = false, onSelect, value, className, children }, ref) => {
  const { registerItem, unregisterItem, isVisible, selectedId, setSelectedId, select } = useCommandCtx();
  const groupId = React.useContext(GroupContext);
  const id = React.useId();
  const label = value ?? textOf(children);
  React.useLayoutEffect(() => {
    registerItem(id, { value: label, disabled, groupId });
    return () => unregisterItem(id);
  }, [id, label, disabled, groupId]);
  if (!isVisible(id)) return null;
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      id,
      role: "option",
      "aria-selected": selectedId === id,
      "aria-disabled": disabled,
      "data-disabled": disabled,
      className: cn(
        "pds-menu-item pds-list-item relative flex cursor-default select-none items-center gap-2 px-3 py-1.5 outline-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-[var(--dim-mmmm)] [&_svg]:shrink-0",
        className
      ),
      onClick: () => {
        if (disabled) return;
        setSelectedId(id);
        onSelect?.(label);
        select(id);
      },
      onKeyDown: (event) => {
        if (event.key === "Enter" && !disabled) {
          event.preventDefault();
          select(id);
        }
      },
      children
    }
  );
});
CommandItem.displayName = "CommandItem";
const CommandShortcut = ({ className, ...props }) => {
  return /* @__PURE__ */ jsx(
    "span",
    {
      className: cn("ml-auto text-xs tracking-widest text-muted-foreground", className),
      ...props
    }
  );
};
CommandShortcut.displayName = "CommandShortcut";
export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut
};
