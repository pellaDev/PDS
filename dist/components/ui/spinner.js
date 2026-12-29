import { jsx } from "react/jsx-runtime";
import { Icon } from "./icon";
import { cn } from "../../lib/utils";
function Spinner({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    Icon,
    {
      ...props,
      name: "loader",
      role: "status",
      "aria-label": "Loading",
      "aria-hidden": false,
      size: "mini",
      className: cn("animate-spin", className)
    }
  );
}
export {
  Spinner
};
