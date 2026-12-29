import { jsx, jsxs } from "react/jsx-runtime";
import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";
import { usePdsConfig } from "../../config";
import { Icon } from "./icon";
import "./field.css";
import "./input.css";
const inputVariants = cva("pds-field font-light", {
  variants: {
    size: { sm: "[--field-h:var(--dim-lll)]", lg: "[--field-h:var(--dim-l)]" },
    tone: { fill: "pds-field--fill", outline: "pds-field--outline" }
  },
  defaultVariants: { size: "sm" }
});
const Input = React.forwardRef(
  ({ className, type, size, tone, ...props }, ref) => {
    const { fieldStyle } = usePdsConfig();
    return /* @__PURE__ */ jsx(
      "input",
      {
        type,
        ref,
        ...props,
        className: cn(inputVariants({ size, tone: tone ?? fieldStyle }), className)
      }
    );
  }
);
Input.displayName = "Input";
function spinStep(button, dir) {
  const found = button.parentElement?.querySelector('input[type="number"]');
  if (!(found instanceof HTMLInputElement)) return;
  const input = found;
  const step = Math.abs(Number(input.getAttribute("step") ?? "1")) || 1;
  const min = input.getAttribute("min");
  const max = input.getAttribute("max");
  const current = Number(input.value || input.getAttribute("value") || "0");
  let next = current + dir * step;
  if (min !== null && next < Number(min)) next = Number(min);
  if (max !== null && next > Number(max)) next = Number(max);
  if (next === current) return;
  input.value = String(next);
}
const spinSizeVariants = cva("", {
  variants: {
    size: { sm: "[--field-h:var(--dim-lll)]", lg: "[--field-h:var(--dim-l)]" }
  },
  defaultVariants: { size: "sm" }
});
const InputSpin = React.forwardRef(
  ({ className, size, tone, defaultValue, min, max, step = 1, placeholder, ...props }, ref) => {
    const { fieldStyle } = usePdsConfig();
    const spinAttrs = {
      defaultValue: defaultValue !== void 0 ? String(defaultValue) : void 0,
      min: min !== void 0 ? String(min) : void 0,
      max: max !== void 0 ? String(max) : void 0,
      step: String(step),
      placeholder
    };
    return /* @__PURE__ */ jsxs(
      "div",
      {
        ref,
        ...props,
        className: cn(
          "pds-input-spin relative inline-flex items-center w-48",
          spinSizeVariants({ size })
        ),
        children: [
          /* @__PURE__ */ jsx(
            "input",
            {
              type: "number",
              ...spinAttrs,
              className: cn(
                inputVariants({ size, tone: tone ?? fieldStyle }),
                "appearance-none h-full min-w-0 flex-1"
              )
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              "aria-label": "Raise value",
              onClick: (event) => spinStep(event.currentTarget, 1),
              className: "absolute right-0 top-0 h-1/2 w-[var(--dim-ll)] grid place-center cursor-pointer hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
              children: /* @__PURE__ */ jsx(Icon, { name: "chevron-up", size: "mini" })
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              "aria-label": "Lower value",
              onClick: (event) => spinStep(event.currentTarget, -1),
              className: "absolute right-0 bottom-0 h-1/2 w-[var(--dim-ll)] grid place-center cursor-pointer hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
              children: /* @__PURE__ */ jsx(Icon, { name: "chevron-down", size: "mini" })
            }
          )
        ]
      }
    );
  }
);
InputSpin.displayName = "InputSpin";
export {
  Input,
  InputSpin
};
