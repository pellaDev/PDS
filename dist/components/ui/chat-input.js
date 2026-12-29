import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Icon } from "./icon";
import { cn } from "../../lib/utils";
import { usePdsConfig } from "../../config";
import { Button } from "./button";
import { growToContent } from "./field";
import { Separator } from "./separator";
import "./chat-input.css";
function ChatInputTopbar({
  icon,
  actions,
  collapsible = false,
  open,
  defaultOpen = false,
  onOpenChange,
  panel,
  triggerLabel = "Toggle panel",
  className,
  children,
  ...props
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;
  const panelId = React.useId();
  const toggle = () => {
    const next = !isOpen;
    if (open === void 0) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-slot": "chat-input-topbar",
      "data-collapsible": collapsible ? "" : void 0,
      "data-open": collapsible && isOpen ? "" : void 0,
      className: cn("pds-chat-input-topbar", className),
      ...props,
      children: [
        /* @__PURE__ */ jsxs("div", { "data-slot": "chat-input-topbar-header", className: "pds-chat-input-topbar-header", children: [
          icon ? /* @__PURE__ */ jsx(
            "span",
            {
              "data-slot": "chat-input-topbar-tile",
              className: "pds-chat-input-topbar-tile rounded-full",
              children: icon
            }
          ) : null,
          /* @__PURE__ */ jsx("div", { "data-slot": "chat-input-topbar-content", className: "pds-chat-input-topbar-content", children }),
          actions ? /* @__PURE__ */ jsx("div", { "data-slot": "chat-input-topbar-actions", className: "pds-chat-input-topbar-actions", children: actions }) : null,
          collapsible ? /* @__PURE__ */ jsx(
            Button,
            {
              "data-slot": "chat-input-topbar-chevron",
              className: "pds-chat-input-topbar-chevron",
              size: "mini",
              shape: "icon",
              variant: "passive",
              tooltip: "",
              "aria-expanded": isOpen,
              "aria-controls": panelId,
              "aria-label": triggerLabel,
              onClick: toggle,
              children: /* @__PURE__ */ jsx(Icon, { name: "chevron-down", size: "mini" })
            }
          ) : null
        ] }),
        collapsible && isOpen && panel ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(Separator, { "data-slot": "chat-input-topbar-seam", className: "pds-chat-input-topbar-seam" }),
          /* @__PURE__ */ jsx(
            "div",
            {
              id: panelId,
              "data-slot": "chat-input-topbar-panel",
              className: "pds-chat-input-topbar-panel",
              children: panel
            }
          )
        ] }) : null
      ]
    }
  );
}
function ChatInputActions({
  left,
  right,
  className,
  ...props
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-slot": "chat-input-actions",
      className: cn("pds-chat-input-actions", className),
      ...props,
      children: [
        /* @__PURE__ */ jsx("div", { "data-slot": "chat-input-actions-left", className: "pds-chat-input-actions-cluster", children: left }),
        /* @__PURE__ */ jsx(
          "div",
          {
            "data-slot": "chat-input-actions-right",
            className: "pds-chat-input-actions-cluster pds-chat-input-actions-cluster-right",
            children: right
          }
        )
      ]
    }
  );
}
function ChatInputAction({
  avatar,
  icon,
  label,
  className,
  children,
  ...props
}) {
  const pill = label != null;
  return /* @__PURE__ */ jsxs(
    Button,
    {
      "data-pill": pill ? "" : void 0,
      shape: pill ? "label" : "icon",
      className: cn("pds-chat-input-action", className),
      ...props,
      children: [
        avatar ? /* @__PURE__ */ jsx("span", { "data-slot": "chat-input-action-avatar", className: "pds-chat-input-action-avatar", children: avatar }) : null,
        pill ? /* @__PURE__ */ jsxs(Fragment, { children: [
          icon ? /* @__PURE__ */ jsx("span", { "data-slot": "chat-input-action-icon", className: "pds-chat-input-action-icon", children: icon }) : null,
          /* @__PURE__ */ jsx("span", { "data-slot": "chat-input-action-label", className: "pds-chat-input-action-label", children: label })
        ] }) : icon ?? children
      ]
    }
  );
}
const ChatInputField = React.forwardRef(
  ({ actions, tone, autoGrow = true, value, defaultValue, rows, onInput, className, ...props }, ref) => {
    const { fieldStyle } = usePdsConfig();
    const effectiveTone = tone ?? fieldStyle;
    const innerRef = React.useRef(null);
    const setRef = (node) => {
      innerRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    };
    React.useEffect(() => {
      if (autoGrow && innerRef.current) growToContent(innerRef.current);
    }, [autoGrow, value, defaultValue, rows]);
    return /* @__PURE__ */ jsxs(
      "div",
      {
        "data-slot": "chat-input-field",
        className: cn(
          "pds-field",
          effectiveTone === "outline" ? "pds-field--outline" : "pds-field--fill",
          "pds-chat-input-field",
          className
        ),
        children: [
          /* @__PURE__ */ jsx(
            "textarea",
            {
              ref: setRef,
              "data-slot": "chat-input-field-input",
              "data-auto-grow": autoGrow,
              value,
              defaultValue,
              rows,
              onInput: (event) => {
                if (autoGrow) growToContent(event.currentTarget);
                onInput?.(event);
              },
              className: cn("pds-chat-input-field-input", "font-light"),
              ...props
            }
          ),
          actions ? /* @__PURE__ */ jsx("div", { "data-slot": "chat-input-field-actions", className: "pds-chat-input-field-actions", children: actions }) : null
        ]
      }
    );
  }
);
ChatInputField.displayName = "ChatInputField";
function ChatInput({
  topbar,
  className,
  children,
  ...props
}) {
  const { fieldStyle } = usePdsConfig();
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-slot": "chat-input",
      "data-topbar": topbar ? "" : void 0,
      "data-field-style": fieldStyle,
      className: cn("pds-chat-input", className),
      ...props,
      children: [
        topbar,
        /* @__PURE__ */ jsx("div", { "data-slot": "chat-input-box", className: "pds-chat-input-box", children })
      ]
    }
  );
}
export {
  ChatInput,
  ChatInputAction,
  ChatInputActions,
  ChatInputField,
  ChatInputTopbar
};
