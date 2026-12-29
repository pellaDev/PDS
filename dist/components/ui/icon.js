import { jsx } from "react/jsx-runtime";
import { createContext, useContext } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BatteryFull,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Copy,
  GripVertical,
  Loader2,
  Menu,
  Minus,
  MoreHorizontal,
  PanelLeft,
  RotateCcw,
  Search,
  Signal,
  Wifi,
  X
} from "lucide-react";
const ICON_SIZES = {
  mini: 16,
  small: 20,
  large: 24
};
const defaultIconSet = {
  "arrow-left": ArrowLeft,
  "arrow-right": ArrowRight,
  "battery-full": BatteryFull,
  check: Check,
  "chevron-down": ChevronDown,
  "chevron-left": ChevronLeft,
  "chevron-right": ChevronRight,
  "chevron-up": ChevronUp,
  circle: Circle,
  copy: Copy,
  "grip-vertical": GripVertical,
  loader: Loader2,
  menu: Menu,
  minus: Minus,
  "more-horizontal": MoreHorizontal,
  "panel-left": PanelLeft,
  "rotate-ccw": RotateCcw,
  search: Search,
  signal: Signal,
  wifi: Wifi,
  x: X
};
const IconSetContext = createContext(defaultIconSet);
function IconSetProvider({ icons, children }) {
  return /* @__PURE__ */ jsx(IconSetContext.Provider, { value: { ...defaultIconSet, ...icons }, children });
}
function Icon({
  name,
  size,
  ...props
}) {
  const iconSet = useContext(IconSetContext);
  const IconComponent = iconSet[name] ?? defaultIconSet[name];
  const resolvedSize = typeof size === "string" ? ICON_SIZES[size] : size;
  return /* @__PURE__ */ jsx(
    IconComponent,
    {
      "aria-hidden": "true",
      ...props,
      ...resolvedSize !== void 0 ? { size: resolvedSize } : {}
    }
  );
}
export {
  ICON_SIZES,
  Icon,
  IconSetContext,
  IconSetProvider,
  defaultIconSet
};
