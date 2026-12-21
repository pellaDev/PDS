import { jsx } from "react/jsx-runtime";
import * as React from "react";
const AspectRatio = React.forwardRef(({ ratio = 1, style, ...props }, ref) => /* @__PURE__ */ jsx(
  "div",
  {
    style: { position: "relative", width: "100%", paddingBottom: `${100 / ratio}%` },
    "data-radix-aspect-ratio-wrapper": "",
    children: /* @__PURE__ */ jsx(
      "div",
      {
        ...props,
        ref,
        style: { ...style, position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }
      }
    )
  }
));
AspectRatio.displayName = "AspectRatio";
export {
  AspectRatio
};
