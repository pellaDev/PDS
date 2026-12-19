import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import * as React from "react";
import { cn } from "../../lib/utils";
import "./checkbox.css";
const Checkbox = React.forwardRef(
  ({ className, label, glyph, glyphOn, glyphOff, disabled, ...props }, ref) => {
    const hasGlyph = glyph !== void 0 || glyphOn !== void 0 || glyphOff !== void 0;
    return /* @__PURE__ */ jsxs(
      "label",
      {
        className: cn("pds-checkbox", hasGlyph ? "pds-checkbox--glyph" : "", className),
        ...disabled ? { "data-disabled": true } : {},
        children: [
          /* @__PURE__ */ jsx("input", { type: "checkbox", ref, disabled, ...props }),
          /* @__PURE__ */ jsx("span", { className: "pds-checkbox__icon", "aria-hidden": true, children: hasGlyph ? /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx("span", { className: "pds-checkbox__glyph pds-checkbox__glyph--off", children: glyphOff ?? glyph }),
            /* @__PURE__ */ jsx("span", { className: "pds-checkbox__glyph pds-checkbox__glyph--on", children: glyphOn ?? glyph })
          ] }) : /* @__PURE__ */ jsx("svg", { viewBox: "0 0 16 16", width: "16", height: "16", children: /* @__PURE__ */ jsx(
            "path",
            {
              d: "M3.4 8.6l3 3L12.6 5",
              fill: "none",
              stroke: "currentColor",
              strokeWidth: "1.9",
              strokeLinecap: "round",
              strokeLinejoin: "round"
            }
          ) }) }),
          /* @__PURE__ */ jsx("span", { className: "pds-checkbox__label", children: label })
        ]
      }
    );
  }
);
Checkbox.displayName = "Checkbox";
export {
  Checkbox
};
