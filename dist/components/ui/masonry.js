import { jsx } from "react/jsx-runtime";
import * as React from "react";
import { cn } from "../../lib/utils";
import "./masonry.css";
const Masonry = React.forwardRef(
  ({ columns, flow = "column", className, children, ...props }, ref) => /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      "data-slot": "masonry",
      "data-flow": flow,
      style: columns === void 0 ? void 0 : { "--pds-masonry-columns": columns },
      className: cn("pds-masonry", className),
      ...props,
      children
    }
  )
);
Masonry.displayName = "Masonry";
const MasonryItem = React.forwardRef(
  ({ className, children, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, "data-slot": "masonry-item", className: cn(className), ...props, children })
);
MasonryItem.displayName = "MasonryItem";
export {
  Masonry,
  MasonryItem
};
