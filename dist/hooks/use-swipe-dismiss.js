import * as React from "react";
import { tokenPx, tokenRatio } from "../lib/utils";
const dismissAxis = {
  top: { axis: "y", sign: -1 },
  bottom: { axis: "y", sign: 1 },
  left: { axis: "x", sign: -1 },
  right: { axis: "x", sign: 1 }
};
function pannableAlong(node, axis) {
  const style = getComputedStyle(node);
  const overflow = axis === "x" ? style.overflowX : style.overflowY;
  if (overflow !== "auto" && overflow !== "scroll") return false;
  return axis === "x" ? node.scrollWidth > node.clientWidth + 1 : node.scrollHeight > node.clientHeight + 1;
}
function createSwipeDismiss(readSide, readDismiss) {
  let session = null;
  const detach = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", release);
    window.removeEventListener("pointercancel", cancel);
  };
  const move = (event) => {
    if (!session || event.pointerId !== session.pointerId) return;
    const along = (session.axis === "x" ? event.clientX - session.originX : event.clientY - session.originY) * session.sign;
    const cross = Math.abs(
      session.axis === "x" ? event.clientY - session.originY : event.clientX - session.originX
    );
    if (along >= session.threshold && along >= cross) session.armed = true;
  };
  const release = (event) => {
    if (!session || event.pointerId !== session.pointerId) return;
    const armed = session.armed;
    detach();
    session = null;
    if (armed) readDismiss()();
  };
  const cancel = (event) => {
    if (!session || event.pointerId !== session.pointerId) return;
    detach();
    session = null;
  };
  const attach = () => {
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", cancel);
  };
  const onPointerDown = (event) => {
    if (session || event.button !== 0) return;
    const spec = dismissAxis[readSide()];
    if (!spec) return;
    const panel = event.currentTarget;
    for (let node = event.target; node; node = node.parentElement) {
      if (pannableAlong(node, spec.axis)) return;
      if (node === panel) break;
    }
    const ratio = tokenRatio(panel, "--sheet-swipe-close-ratio");
    if (!(ratio > 0)) return;
    const box = panel.getBoundingClientRect();
    const span = spec.axis === "x" ? box.width : box.height;
    const threshold = Math.max(span * ratio, tokenPx(panel, "--dim-ss"));
    if (!(threshold > 0)) return;
    session = {
      pointerId: event.pointerId,
      originX: event.clientX,
      originY: event.clientY,
      axis: spec.axis,
      sign: spec.sign,
      threshold,
      armed: false
    };
    attach();
  };
  return { onPointerDown, detach };
}
function useSwipeDismiss({ side, onDismiss }) {
  const sideRef = React.useRef(side);
  const dismissRef = React.useRef(onDismiss);
  sideRef.current = side;
  dismissRef.current = onDismiss;
  const gestureRef = React.useRef(null);
  if (gestureRef.current === null)
    gestureRef.current = createSwipeDismiss(
      () => sideRef.current,
      () => dismissRef.current
    );
  React.useEffect(() => () => gestureRef.current?.detach(), []);
  return gestureRef.current.onPointerDown;
}
export {
  useSwipeDismiss
};
