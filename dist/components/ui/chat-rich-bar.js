import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Icon } from "./icon";
import { cn } from "../../lib/utils";
import { Button } from "./button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";
import { Separator } from "./separator";
import "./chat-rich-bar.css";
function ChatRichBar({
  icon,
  title,
  description,
  actions,
  triggerLabel = "Toggle panel",
  open,
  defaultOpen,
  onOpenChange,
  className,
  children,
  ...props
}) {
  return /* @__PURE__ */ jsxs(
    Collapsible,
    {
      "data-slot": "chat-rich-bar",
      "data-pds-card-tone": "",
      open,
      defaultOpen,
      onOpenChange,
      className: cn("pds-chat-rich-bar bg-surface-card", className),
      ...props,
      children: [
        /* @__PURE__ */ jsxs("div", { "data-slot": "chat-rich-bar-row", className: "pds-chat-rich-bar-row", children: [
          icon ? /* @__PURE__ */ jsx("span", { "data-slot": "chat-rich-bar-tile", className: "pds-chat-rich-bar-tile", children: icon }) : null,
          /* @__PURE__ */ jsxs("div", { "data-slot": "chat-rich-bar-text", className: "pds-chat-rich-bar-text", children: [
            /* @__PURE__ */ jsx("p", { "data-slot": "chat-rich-bar-title", className: "pds-chat-rich-bar-title", children: title }),
            description ? /* @__PURE__ */ jsx("p", { "data-slot": "chat-rich-bar-description", className: "pds-chat-rich-bar-description", children: description }) : null
          ] }),
          actions ? /* @__PURE__ */ jsx("div", { "data-slot": "chat-rich-bar-actions", className: "pds-chat-rich-bar-actions", children: actions }) : null,
          /* @__PURE__ */ jsx(CollapsibleTrigger, { asChild: true, children: /* @__PURE__ */ jsx(
            Button,
            {
              "data-slot": "chat-rich-bar-chevron",
              className: "pds-chat-rich-bar-chevron",
              size: "small",
              shape: "icon",
              variant: "passive",
              tooltip: triggerLabel,
              children: /* @__PURE__ */ jsx(Icon, { name: "chevron-down", size: "small", "aria-hidden": "true" })
            }
          ) })
        ] }),
        /* @__PURE__ */ jsx(CollapsibleContent, { className: "pds-chat-rich-bar-content", children: children ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(Separator, { "data-slot": "chat-rich-bar-seam", className: "pds-chat-rich-bar-seam" }),
          /* @__PURE__ */ jsx("div", { "data-slot": "chat-rich-bar-children", className: "pds-chat-rich-bar-children", children })
        ] }) : null })
      ]
    }
  );
}
export {
  ChatRichBar
};
