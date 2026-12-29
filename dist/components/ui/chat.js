import { jsx, jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Icon } from "./icon";
import { cn } from "../../lib/utils";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";
import { Separator } from "./separator";
import { Button } from "./button";
import { Spinner } from "./spinner";
import "./chat.css";
function ChatMessage({
  role,
  avatar,
  name,
  time,
  date,
  className,
  children,
  ...props
}) {
  const textRef = React.useRef(null);
  const [copied, setCopied] = React.useState(false);
  const copyTimer = React.useRef(void 0);
  const copy = () => {
    const text = textRef.current?.textContent ?? "";
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {
    });
    setCopied(true);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1500);
  };
  const copyButton = /* @__PURE__ */ jsx(
    Button,
    {
      size: "mini",
      shape: "icon",
      variant: "link",
      "aria-label": copied ? "Copied" : "Copy message",
      onClick: copy,
      children: copied ? /* @__PURE__ */ jsx(Icon, { name: "check", size: "mini" }) : /* @__PURE__ */ jsx(Icon, { name: "copy", size: "mini" })
    }
  );
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-slot": "chat-message",
      "data-role": role,
      className: cn("pds-chat-message", className),
      ...props,
      children: [
        avatar ? /* @__PURE__ */ jsx("div", { "data-slot": "chat-message-avatar", className: "pds-chat-message-avatar", children: avatar }) : null,
        /* @__PURE__ */ jsxs("div", { "data-slot": "chat-message-body", className: "pds-chat-message-body", children: [
          name ? /* @__PURE__ */ jsx("p", { "data-slot": "chat-message-name", className: "pds-chat-message-name", children: name }) : null,
          /* @__PURE__ */ jsx("div", { ref: textRef, "data-slot": "chat-message-text", className: "pds-chat-message-text", children })
        ] }),
        /* @__PURE__ */ jsxs("div", { "data-slot": "chat-message-meta", className: "pds-chat-message-meta", children: [
          role === "assistant" ? copyButton : null,
          date ? /* @__PURE__ */ jsx("span", { "data-slot": "chat-message-date", className: "pds-chat-message-date", children: date }) : null,
          time ? /* @__PURE__ */ jsx("span", { "data-slot": "chat-message-time", className: "pds-chat-message-time", children: time }) : null,
          role === "user" ? copyButton : null
        ] })
      ]
    }
  );
}
function ChatProcess({
  kind,
  icon,
  label,
  summary,
  defaultOpen,
  className,
  children,
  ...props
}) {
  return /* @__PURE__ */ jsxs(
    Collapsible,
    {
      "data-slot": "chat-process",
      "data-kind": kind,
      defaultOpen: defaultOpen ?? kind === "code",
      className: cn("pds-chat-process", className),
      ...props,
      children: [
        /* @__PURE__ */ jsxs(CollapsibleTrigger, { className: "pds-chat-process-row", children: [
          icon ? /* @__PURE__ */ jsx("span", { "data-slot": "chat-process-icon", className: "pds-chat-process-icon", children: icon }) : null,
          /* @__PURE__ */ jsx("span", { "data-slot": "chat-process-label", className: "pds-chat-process-label", children: label }),
          /* @__PURE__ */ jsx("span", { "data-slot": "chat-process-summary", className: "pds-chat-process-summary", children: summary }),
          /* @__PURE__ */ jsx(
            Icon,
            {
              name: "chevron-down",
              size: "mini",
              "aria-hidden": "true",
              "data-slot": "chat-process-chevron",
              className: "pds-chat-process-chevron"
            }
          )
        ] }),
        /* @__PURE__ */ jsx(CollapsibleContent, { className: "pds-chat-process-content", children: children ? /* @__PURE__ */ jsxs("div", { "data-slot": "chat-process-children", className: "pds-chat-process-children", children: [
          kind === "code" ? /* @__PURE__ */ jsx(Separator, { orientation: "vertical", decorative: true, className: "h-auto self-stretch" }) : null,
          /* @__PURE__ */ jsx("div", { className: "pds-chat-process-children-list", children })
        ] }) : null })
      ]
    }
  );
}
function ChatStatus({
  icon,
  label,
  className,
  ...props
}) {
  return /* @__PURE__ */ jsxs("div", { "data-slot": "chat-status", className: cn("pds-chat-status", className), ...props, children: [
    /* @__PURE__ */ jsx("div", { "data-slot": "chat-status-rule", className: "pds-chat-status-rule" }),
    /* @__PURE__ */ jsxs("div", { "data-slot": "chat-status-row", className: "pds-chat-status-row", children: [
      /* @__PURE__ */ jsx("span", { "data-slot": "chat-status-icon", className: "pds-chat-status-icon", children: icon ?? /* @__PURE__ */ jsx(Spinner, {}) }),
      /* @__PURE__ */ jsx("span", { "data-slot": "chat-status-label", className: "pds-chat-status-label", children: label })
    ] })
  ] });
}
function ChatFooter({ className, children, ...props }) {
  return /* @__PURE__ */ jsx("div", { "data-slot": "chat-footer", className: cn("pds-chat-footer", className), ...props, children });
}
function ChatFooterItem({
  icon,
  legend,
  className,
  children,
  ...props
}) {
  return /* @__PURE__ */ jsxs("span", { "data-slot": "chat-footer-item", className: cn("pds-chat-footer-item", className), ...props, children: [
    /* @__PURE__ */ jsx("span", { "data-slot": "chat-footer-item-icon", className: "pds-chat-footer-item-icon", children: icon }),
    /* @__PURE__ */ jsx("span", { "data-slot": "chat-footer-item-value", className: "pds-chat-footer-item-value", children }),
    legend ? /* @__PURE__ */ jsx("span", { "data-slot": "chat-footer-item-legend", className: "pds-chat-footer-item-legend", children: legend }) : null
  ] });
}
export {
  ChatFooter,
  ChatFooterItem,
  ChatMessage,
  ChatProcess,
  ChatStatus
};
