import { jsx, jsxs } from "react/jsx-runtime";
import * as React from "react";
import { createPortal } from "react-dom";
import "./tooltip.css";
import { useDevicePortal } from "../../hooks/use-mobile";
function Tooltip({ content, variant = "default", children, ...props }) {
  const [anchor, setAnchor] = React.useState(null);
  const show = (element) => setAnchor(element.getBoundingClientRect());
  const hide = () => setAnchor(null);
  const triggerOf = (wrapper) => wrapper.firstElementChild ?? wrapper;
  React.useEffect(() => {
    if (!anchor) return;
    const onInvalidate = () => setAnchor(null);
    window.addEventListener("scroll", onInvalidate, true);
    window.addEventListener("resize", onInvalidate);
    return () => {
      window.removeEventListener("scroll", onInvalidate, true);
      window.removeEventListener("resize", onInvalidate);
    };
  }, [anchor]);
  const portal = useDevicePortal();
  const origin = portal ? portal.getBoundingClientRect() : null;
  const left = anchor ? origin ? anchor.left - origin.left : anchor.left : void 0;
  const bottom = anchor ? "calc(" + ((origin ? origin.bottom : window.innerHeight) - anchor.top) + "px + var(--dim-sss))" : void 0;
  return /* @__PURE__ */ jsxs(
    "span",
    {
      className: "pds-tooltip",
      onMouseEnter: (event) => show(triggerOf(event.currentTarget)),
      onMouseLeave: hide,
      onFocus: (event) => {
        const target = event.target;
        if (target !== event.currentTarget) show(target);
      },
      onBlur: hide,
      ...props,
      children: [
        children,
        anchor && typeof document !== "undefined" && createPortal(
          /* @__PURE__ */ jsx(
            "span",
            {
              role: "tooltip",
              className: "pds-tooltip__bubble",
              "data-variant": variant,
              style: { left: (left ?? 0) + anchor.width / 2, bottom },
              children: content
            }
          ),
          portal ?? document.body
        )
      ]
    }
  );
}
export {
  Tooltip
};
