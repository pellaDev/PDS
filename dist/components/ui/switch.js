import { jsx, jsxs } from "react/jsx-runtime";
import * as React from "react";
import "./switch.css";
import { cn } from "../../lib/utils";
import { Label } from "./label";
const Switch = React.forwardRef(function Switch2({ label, disabled, className, labelClassName, ...props }, ref) {
  return /* @__PURE__ */ jsx(Label, { style: { display: "inline-flex" }, className, children: /* @__PURE__ */ jsxs("span", { className: "pds-toggle", "data-disabled": disabled || void 0, children: [
    /* @__PURE__ */ jsx("input", { ref, type: "checkbox", disabled, ...props }),
    /* @__PURE__ */ jsx("span", { className: "pds-toggle__switch", "aria-hidden": true, children: /* @__PURE__ */ jsx("span", { className: "pds-toggle__thumb" }) }),
    label ? /* @__PURE__ */ jsx("span", { className: cn("pds-toggle__label", labelClassName), children: label }) : null
  ] }) });
});
Switch.displayName = "Pella Switch";
const SwitchIcon = React.forwardRef(function SwitchIcon2({ icon, iconOn, iconOff, label, disabled, className, labelClassName, ...props }, ref) {
  const off = iconOff ?? icon;
  const on = iconOn ?? icon;
  return /* @__PURE__ */ jsx(Label, { style: { display: "inline-flex" }, className, children: /* @__PURE__ */ jsxs("span", { className: "pds-toggle pds-toggle--icon", "data-disabled": disabled || void 0, children: [
    /* @__PURE__ */ jsx("input", { ref, type: "checkbox", disabled, ...props }),
    /* @__PURE__ */ jsxs("span", { className: "pds-toggle__switch", "aria-hidden": true, children: [
      /* @__PURE__ */ jsx("span", { className: "pds-toggle__knob" }),
      /* @__PURE__ */ jsx("span", { className: "pds-toggle__cell pds-toggle__cell--off", children: off }),
      /* @__PURE__ */ jsx("span", { className: "pds-toggle__cell pds-toggle__cell--on", children: on })
    ] }),
    label ? /* @__PURE__ */ jsx("span", { className: cn("pds-toggle__label", labelClassName), children: label }) : null
  ] }) });
});
SwitchIcon.displayName = "Pella SwitchIcon";
export {
  Switch,
  SwitchIcon
};
