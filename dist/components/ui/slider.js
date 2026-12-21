"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import * as React from "react";
import { cn } from "../../lib/utils";
import { composeEventHandlers } from "../../lib/roving-focus";
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const toPercent = (value, min, max) => max === min ? 0 : clamp(100 * (value - min) / (max - min), 0, 100);
function thumbOffsetPx(percent, direction) {
  const half = 6;
  const lin = percent / 50 * half;
  return (half - lin * direction) * direction;
}
const normalizeValues = (v) => {
  if (v == null) return [];
  return Array.isArray(v) ? v.map(Number) : [Number(v)];
};
const getNextSortedValues = (prevValues, nextValue, atIndex) => {
  const nextValues = [...prevValues];
  nextValues[atIndex] = nextValue;
  return nextValues.sort((a, b) => a - b);
};
const getClosestValueIndex = (values, nextValue) => {
  if (values.length === 1) return 0;
  const distances = values.map((value) => Math.abs(value - nextValue));
  const closestDistance = Math.min(...distances);
  return distances.indexOf(closestDistance);
};
const hasMinStepsBetweenValues = (values, minSteps) => {
  if (minSteps > 0) {
    const steps = values.slice(0, -1).map((value, index) => values[index + 1] - value);
    return Math.min(...steps) >= minSteps;
  }
  return true;
};
const linearScale = (input, output) => (value) => {
  if (input[0] === input[1] || output[0] === output[1]) return output[0];
  const ratio = (output[1] - output[0]) / (input[1] - input[0]);
  return output[0] + ratio * (value - input[0]);
};
const getDecimalCount = (value) => {
  if (!Number.isFinite(value)) return 0;
  const str = value.toString();
  if (str.includes("e")) {
    const [coefficient, exponent] = str.split("e");
    const decimalPart2 = coefficient.split(".")[1] || "";
    return Math.max(0, decimalPart2.length - Number(exponent));
  }
  const decimalPart = str.split(".")[1];
  return decimalPart ? decimalPart.length : 0;
};
const roundValue = (value, decimalCount) => {
  const rounder = Math.pow(10, decimalCount);
  return Math.round(value * rounder) / rounder;
};
const getNextStepValue = (value, opts) => {
  const { min, step, direction, multiplier } = opts;
  const decimalCount = getDecimalCount(step);
  const stepsFromMin = (value - min) / step;
  const nearestSteps = Math.round(stepsFromMin);
  const isAligned = roundValue(nearestSteps * step + min, decimalCount) === roundValue(value, decimalCount);
  let nextSteps;
  if (isAligned) {
    nextSteps = nearestSteps + multiplier * direction;
  } else if (direction > 0) {
    nextSteps = Math.ceil(stepsFromMin);
  } else {
    nextSteps = Math.floor(stepsFromMin);
  }
  return roundValue(nextSteps * step + min, decimalCount);
};
const getThumbLabel = (index, totalValues) => {
  if (totalValues > 2) return "Value " + (index + 1) + " of " + totalValues;
  if (totalValues === 2) return ["Minimum", "Maximum"][index];
  return void 0;
};
const BACK_KEYS = {
  "from-left": ["Home", "PageDown", "ArrowDown", "ArrowLeft"],
  "from-right": ["Home", "PageDown", "ArrowDown", "ArrowRight"],
  "from-bottom": ["Home", "PageDown", "ArrowDown", "ArrowLeft"],
  "from-top": ["Home", "PageDown", "ArrowUp", "ArrowLeft"]
};
const PAGE_KEYS = ["PageUp", "PageDown"];
const ARROW_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
function SliderBubbleInput({ value, name, form }) {
  const inputRef = React.useRef(null);
  const prevValueRef = React.useRef(value);
  React.useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const descriptor = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value");
    const setValue = descriptor?.set;
    if (prevValueRef.current !== value && setValue) {
      const event = new Event("input", { bubbles: true });
      setValue.call(input, value);
      input.dispatchEvent(event);
    }
    prevValueRef.current = value;
  }, [value]);
  return /* @__PURE__ */ jsx(
    "input",
    {
      ref: inputRef,
      style: { display: "none" },
      name,
      form,
      defaultValue: value
    }
  );
}
const Slider = React.forwardRef((props, ref) => {
  const {
    className,
    children,
    orientation = "horizontal",
    min,
    max,
    step,
    value,
    defaultValue,
    onValueChange,
    onValueCommit,
    inverted = false,
    disabled = false,
    minStepsBetweenThumbs = 0,
    name,
    form,
    onKeyDown,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    ...rootProps
  } = props;
  const vertical = orientation === "vertical";
  const lo = Number(min ?? 0);
  const hi = Number(max ?? 100);
  const stepSize = Number(step ?? 1);
  const isControlled = value !== void 0 && value !== null;
  const [internal, setInternal] = React.useState(() => {
    const dv = normalizeValues(defaultValue);
    return dv.length ? dv : [lo];
  });
  const vals = isControlled ? normalizeValues(value) : internal;
  const bubbleName = name ? name + (vals.length > 1 ? "[]" : "") : void 0;
  const rootRef = React.useRef(null);
  const composedRef = React.useCallback(
    (node) => {
      rootRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref]
  );
  const thumbNodes = React.useRef([]);
  const valueIndexToChangeRef = React.useRef(0);
  const isKeyboardInteractionRef = React.useRef(false);
  const valuesBeforeSlideStartRef = React.useRef(vals);
  const trackRef = React.useRef(null);
  const [trackSize, setTrackSize] = React.useState(0);
  React.useLayoutEffect(() => {
    const el = trackRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setTrackSize(vertical ? r.height : r.width);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [vertical]);
  const direction = inverted ? -1 : 1;
  const slidingFromStart = direction === 1;
  const isSlidingFromLeft = !inverted;
  const isSlidingFromBottom = !inverted;
  const slideDirection = vertical ? isSlidingFromBottom ? "from-bottom" : "from-top" : isSlidingFromLeft ? "from-left" : "from-right";
  const centers = vals.map((v) => {
    const pct = toPercent(v, lo, hi);
    return pct / 100 * trackSize + thumbOffsetPx(pct, direction);
  });
  const minC = centers.length ? Math.min(...centers) : 0;
  const maxC = centers.length ? Math.max(...centers) : 0;
  const fillAnchor = vals.length === 1 ? 0 : minC;
  const fillSpan = vals.length === 1 ? centers[0] ?? 0 : Math.max(0, maxC - minC);
  let fillStyle = { display: "none" };
  if (trackSize > 0 && vals.length) {
    if (vertical) {
      fillStyle = slidingFromStart ? { bottom: fillAnchor, height: fillSpan } : { top: fillAnchor, height: fillSpan };
    } else {
      fillStyle = slidingFromStart ? { left: fillAnchor, width: fillSpan } : { right: fillAnchor, width: fillSpan };
    }
  }
  function updateValues(rawValue, atIndex, commit = false) {
    const decimalCount = getDecimalCount(stepSize);
    const snapped = roundValue(
      Math.round((rawValue - lo) / stepSize) * stepSize + lo,
      decimalCount
    );
    const nextValue = clamp(snapped, lo, hi);
    const prevValues = vals;
    const nextValues = getNextSortedValues(prevValues, nextValue, atIndex);
    if (!hasMinStepsBetweenValues(nextValues, minStepsBetweenThumbs * stepSize)) return;
    valueIndexToChangeRef.current = nextValues.indexOf(nextValue);
    const hasChanged = String(nextValues) !== String(prevValues);
    if (!hasChanged) return;
    if (commit) onValueCommit?.(nextValues);
    if (!isControlled) setInternal(nextValues);
    thumbNodes.current[valueIndexToChangeRef.current]?.focus({ preventScroll: true });
    isKeyboardInteractionRef.current = false;
    onValueChange?.(nextValues);
  }
  const getValueFromPointer = (pointerPosition) => {
    const el = rootRef.current;
    if (!el) return lo;
    const rect = el.getBoundingClientRect();
    const input = vertical ? [0, rect.height] : [0, rect.width];
    const output = vertical ? isSlidingFromBottom ? [hi, lo] : [lo, hi] : isSlidingFromLeft ? [lo, hi] : [hi, lo];
    return linearScale(input, output)(pointerPosition - (vertical ? rect.top : rect.left));
  };
  const handleSlideStart = (event) => {
    const next = getValueFromPointer(vertical ? event.clientY : event.clientX);
    updateValues(next, getClosestValueIndex(vals, next));
  };
  const handleSlideMove = (event) => {
    const next = getValueFromPointer(vertical ? event.clientY : event.clientX);
    updateValues(next, valueIndexToChangeRef.current);
  };
  const handleSlideEnd = () => {
    const hasChanged = String(vals) !== String(valuesBeforeSlideStartRef.current);
    if (hasChanged) onValueCommit?.(vals);
  };
  return /* @__PURE__ */ jsx(
    "span",
    {
      ...rootProps,
      ref: composedRef,
      "aria-disabled": disabled,
      "data-orientation": orientation,
      "data-disabled": disabled ? "" : void 0,
      className: cn(
        "group/slider relative flex touch-none select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-[var(--opacity-disabled)]",
        vertical ? "h-full w-2 justify-center" : "w-full items-center",
        className
      ),
      onKeyDown: composeEventHandlers(onKeyDown, (event) => {
        if (disabled) return;
        if (event.key === "Home") {
          isKeyboardInteractionRef.current = true;
          updateValues(lo, 0, true);
          event.preventDefault();
        } else if (event.key === "End") {
          isKeyboardInteractionRef.current = true;
          updateValues(hi, vals.length - 1, true);
          event.preventDefault();
        } else if (PAGE_KEYS.concat(ARROW_KEYS).includes(event.key)) {
          isKeyboardInteractionRef.current = true;
          const isPageKey = PAGE_KEYS.includes(event.key);
          const isSkipKey = isPageKey || event.shiftKey && ARROW_KEYS.includes(event.key);
          const multiplier = isSkipKey ? 10 : 1;
          const atIndex = valueIndexToChangeRef.current;
          const isBackKey = BACK_KEYS[slideDirection].includes(event.key);
          const stepDirection = isBackKey ? -1 : 1;
          const nextValue = getNextStepValue(vals[atIndex] ?? lo, {
            min: lo,
            step: stepSize,
            direction: stepDirection,
            multiplier
          });
          updateValues(nextValue, atIndex, true);
          event.preventDefault();
        }
      }),
      onPointerDown: composeEventHandlers(onPointerDown, (event) => {
        if (!disabled) {
          valuesBeforeSlideStartRef.current = vals;
          isKeyboardInteractionRef.current = false;
        }
        const target = event.target;
        target.setPointerCapture(event.pointerId);
        event.preventDefault();
        if (disabled) return;
        const thumbEl = target.closest('[role="slider"]');
        if (thumbEl) {
          thumbEl.focus({ preventScroll: true });
        } else {
          handleSlideStart(event);
        }
      }),
      onPointerMove: composeEventHandlers(onPointerMove, (event) => {
        const target = event.target;
        if (!disabled && target.hasPointerCapture(event.pointerId)) handleSlideMove(event);
      }),
      onPointerUp: composeEventHandlers(onPointerUp, (event) => {
        const target = event.target;
        if (target.hasPointerCapture(event.pointerId)) {
          target.releasePointerCapture(event.pointerId);
          if (!disabled) handleSlideEnd();
        }
      }),
      children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(
          "span",
          {
            ref: trackRef,
            "data-orientation": orientation,
            "data-disabled": disabled ? "" : void 0,
            className: cn(
              "relative grow overflow-hidden rounded-full bg-(--state-track-idle)",
              vertical ? "h-full w-2" : "h-2 w-full"
            ),
            children: /* @__PURE__ */ jsx(
              "span",
              {
                "aria-hidden": "true",
                className: "absolute h-full w-full bg-primary",
                style: fillStyle
              }
            )
          }
        ),
        vals.map((v, i) => {
          const pct = toPercent(v, lo, hi);
          const offsetPx = thumbOffsetPx(pct, direction);
          const wrapperStyle = {
            position: "absolute",
            transform: vertical ? "translateY(50%)" : "translateX(-50%)"
          };
          const calc = "calc(" + pct + "% + " + offsetPx + "px)";
          if (vertical) {
            if (isSlidingFromBottom) wrapperStyle.bottom = calc;
            else wrapperStyle.top = calc;
          } else {
            if (isSlidingFromLeft) wrapperStyle.left = calc;
            else wrapperStyle.right = calc;
          }
          return /* @__PURE__ */ jsxs("span", { style: wrapperStyle, children: [
            /* @__PURE__ */ jsx(
              "span",
              {
                role: "slider",
                "aria-label": getThumbLabel(i, vals.length),
                "aria-valuemin": lo,
                "aria-valuenow": v,
                "aria-valuemax": hi,
                "aria-orientation": orientation,
                "data-orientation": orientation,
                "data-disabled": disabled ? "" : void 0,
                tabIndex: disabled ? void 0 : 0,
                className: "block size-3 rounded-full bg-primary shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring data-[disabled]:pointer-events-none",
                ref: (node) => {
                  thumbNodes.current[i] = node;
                },
                onFocus: () => {
                  valueIndexToChangeRef.current = i;
                }
              }
            ),
            bubbleName ? /* @__PURE__ */ jsx(SliderBubbleInput, { value: v, name: bubbleName, form }) : null
          ] }, i);
        })
      ] })
    }
  );
});
Slider.displayName = "Slider";
export {
  Slider
};
