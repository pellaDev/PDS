import * as React from 'react';

import { tokenPx } from '../lib/utils';

const openAxis = {
  left: { axis: 'x', sign: 1 },
  right: { axis: 'x', sign: -1 },
} as const;

export interface EdgeSwipeOpenOptions {
  side: keyof typeof openAxis;

  onOpen: () => void;
}

interface EdgeSwipeSession {
  pointerId: number;
  originX: number;
  originY: number;

  sign: 1 | -1;

  threshold: number;
  armed: boolean;
}

function createEdgeSwipeOpen(readSide: () => keyof typeof openAxis, readOpen: () => () => void) {
  let session: EdgeSwipeSession | null = null;

  const detach = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', release);
    window.removeEventListener('pointercancel', cancel);
  };

  const move = (event: PointerEvent) => {
    if (!session || event.pointerId !== session.pointerId) return;
    const along = (event.clientX - session.originX) * session.sign;
    const cross = Math.abs(event.clientY - session.originY);
    if (along >= session.threshold && along >= cross) session.armed = true;
  };

  const release = (event: PointerEvent) => {
    if (!session || event.pointerId !== session.pointerId) return;
    const armed = session.armed;
    detach();
    session = null;
    if (armed) readOpen()();
  };

  const cancel = (event: PointerEvent) => {
    if (!session || event.pointerId !== session.pointerId) return;
    detach();
    session = null;
  };

  const attach = () => {
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', cancel);
  };

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (session || event.button !== 0) return;
    const spec = openAxis[readSide()];
    if (!spec) return;
    const strip = event.currentTarget;
    const box = strip.getBoundingClientRect();
    const threshold = Math.max(box.width, tokenPx(strip, '--dim-ss'));
    if (!(threshold > 0)) return;
    session = {
      pointerId: event.pointerId,
      originX: event.clientX,
      originY: event.clientY,
      sign: spec.sign,
      threshold,
      armed: false,
    };
    attach();
  };

  return { onPointerDown, detach };
}

export function useEdgeSwipeOpen({ side, onOpen }: EdgeSwipeOpenOptions) {
  const sideRef = React.useRef(side);
  const openRef = React.useRef(onOpen);
  sideRef.current = side;
  openRef.current = onOpen;

  const gestureRef = React.useRef<ReturnType<typeof createEdgeSwipeOpen> | null>(null);
  if (gestureRef.current === null)
    gestureRef.current = createEdgeSwipeOpen(
      () => sideRef.current,
      () => openRef.current,
    );
  React.useEffect(() => () => gestureRef.current?.detach(), []);

  return gestureRef.current.onPointerDown;
}
