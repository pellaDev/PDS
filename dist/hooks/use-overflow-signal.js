import * as React from "react";
function useOverflowSignal(sourceRef, targetRef) {
  React.useLayoutEffect(() => {
    const source = sourceRef.current;
    if (!source) return;
    const target = targetRef?.current ?? source;
    const sync = () => {
      const overflowing = source.scrollHeight > source.clientHeight + 1 || source.scrollWidth > source.clientWidth + 1;
      const next = overflowing ? "true" : "false";
      if (target.getAttribute("data-overflowing") !== next) {
        target.setAttribute("data-overflowing", next);
      }
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(source);
    if (source.firstElementChild) observer.observe(source.firstElementChild);
    source.addEventListener("scroll", sync, { passive: true });
    return () => {
      observer.disconnect();
      source.removeEventListener("scroll", sync);
    };
  }, [sourceRef, targetRef]);
}
export {
  useOverflowSignal
};
