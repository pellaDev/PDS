"use client";
import { jsx } from "react/jsx-runtime";
import * as React from "react";
import { cn } from "../../lib/utils";
import { useIsMobile } from "../../hooks/use-mobile";
import { ResizablePanel } from "./resizable";
const TemplateSidebarLeft = React.forwardRef(
  ({ defaultSize = 30, minSize = 20, order, className, children, ...props }, ref) => {
    if (useIsMobile()) {
      return /* @__PURE__ */ jsx(
        "div",
        {
          "data-slot": "template-offcanvas",
          className: cn("contents", className),
          style: order !== void 0 ? { order } : void 0,
          children
        }
      );
    }
    const panelClass = className ? { className } : {};
    return /* @__PURE__ */ jsx(
      ResizablePanel,
      {
        defaultSize,
        minSize,
        ...panelClass,
        ...props,
        ref,
        children
      }
    );
  }
);
TemplateSidebarLeft.displayName = "TemplateSidebarLeft";
const TemplateSidebarRight = React.forwardRef(
  ({ defaultSize = 30, minSize = 20, order, className, children, ...props }, ref) => {
    if (useIsMobile()) {
      return /* @__PURE__ */ jsx(
        "div",
        {
          "data-slot": "template-offcanvas",
          className: cn("contents", className),
          style: order !== void 0 ? { order } : void 0,
          children
        }
      );
    }
    const panelClass = className ? { className } : {};
    return /* @__PURE__ */ jsx(
      ResizablePanel,
      {
        defaultSize,
        minSize,
        ...panelClass,
        ...props,
        ref,
        children
      }
    );
  }
);
TemplateSidebarRight.displayName = "TemplateSidebarRight";
export {
  TemplateSidebarLeft,
  TemplateSidebarRight
};
