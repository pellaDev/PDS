import * as React from 'react';
import { Slot, Slottable } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { Move } from 'lucide-react';

import { cn } from '../../lib/utils';
import { Button } from './button';
import './draggable.css';

export type DraggableDirection = 'up' | 'down' | 'left' | 'right';

export interface DraggableDisplacement {
  x: number;

  y: number;

  direction: DraggableDirection;
}

const draggableVariants = cva('pds-draggable');

export interface DraggableProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onDragStart' | 'onDragEnd'> {
  disabled?: boolean;

  asChild?: boolean;

  held?: boolean;

  onDragStart?: () => void;

  onDragEnd?: (displacement: DraggableDisplacement) => void;
}

interface DragSession {
  pointerId: number;
  startX: number;
  startY: number;
  timer: number | null;
  held: boolean;
}

function Draggable({
  className,
  disabled = false,
  asChild = false,
  held,
  onDragStart,
  onDragEnd,
  children,
  ...props
}: DraggableProps) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const sessionRef = React.useRef<DragSession | null>(null);

  const listenersRef = React.useRef<{
    move: (event: PointerEvent) => void;
    up: (event: PointerEvent) => void;
    cancel: (event: PointerEvent) => void;
  } | null>(null);
  const [internalHeld, setInternalHeld] = React.useState(false);

  const controlled = held !== undefined;
  const isHeld = controlled ? held : internalHeld;

  function setPointerVars(el: HTMLElement, x: number, y: number) {
    el.style.setProperty('--pds-drag-x', `${x}px`);
    el.style.setProperty('--pds-drag-y', `${y}px`);
  }

  function holdThresholdMs(el: HTMLElement) {
    const raw = getComputedStyle(el).getPropertyValue('--duration-slow').trim();
    const ms = Number.parseFloat(raw);
    return Number.isFinite(ms) && ms > 0 ? ms : 0;
  }

  function handleMove(event: PointerEvent) {
    const session = sessionRef.current;
    if (!session || event.pointerId !== session.pointerId) return;
    const el = hostRef.current;
    if (!el) return;
    setPointerVars(el, event.clientX, event.clientY);
  }

  function endSession(release?: { x: number; y: number }) {
    const session = sessionRef.current;
    if (!session) return;
    sessionRef.current = null;
    if (session.timer !== null) window.clearTimeout(session.timer);
    const listeners = listenersRef.current;
    if (listeners) {
      window.removeEventListener('pointermove', listeners.move);
      window.removeEventListener('pointerup', listeners.up);
      window.removeEventListener('pointercancel', listeners.cancel);
      listenersRef.current = null;
    }
    const el = hostRef.current;
    if (el) {
      el.removeAttribute('data-dragged');
      el.style.userSelect = '';
    }
    setInternalHeld(false);
    if (release && session.held) {
      const dx = release.x - session.startX;
      const dy = release.y - session.startY;
      const direction: DraggableDirection =
        Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'right' : 'left') : dy >= 0 ? 'down' : 'up';
      onDragEnd?.({ x: dx, y: dy, direction });
    }
  }

  const endSessionRef = React.useRef(endSession);
  endSessionRef.current = endSession;
  React.useEffect(() => () => endSessionRef.current(), []);

  function handleUp(event: PointerEvent) {
    const session = sessionRef.current;
    if (!session || event.pointerId !== session.pointerId) return;
    endSession({ x: event.clientX, y: event.clientY });
  }

  function handleCancel(event: PointerEvent) {
    const session = sessionRef.current;
    if (!session || event.pointerId !== session.pointerId) return;
    endSession();
  }

  function beginHeld() {
    const session = sessionRef.current;
    if (!session || session.held) return;
    session.held = true;
    hostRef.current?.setAttribute('data-dragged', '');
    setInternalHeld(true);
    onDragStart?.();
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (disabled || controlled) return;

    if (event.pointerType === 'touch') return;
    if (event.button !== 0) return;

    const target = event.target as HTMLElement | null;
    if (target && target.closest('button, a, input, textarea, select')) return;
    const el = hostRef.current;
    if (!el) return;
    sessionRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      timer: null,
      held: false,
    };

    setPointerVars(el, event.clientX, event.clientY);
    el.style.userSelect = 'none';
    const listeners = { move: handleMove, up: handleUp, cancel: handleCancel };
    listenersRef.current = listeners;
    window.addEventListener('pointermove', listeners.move);
    window.addEventListener('pointerup', listeners.up);
    window.addEventListener('pointercancel', listeners.cancel);
    sessionRef.current.timer = window.setTimeout(beginHeld, holdThresholdMs(el));
  }

  React.useEffect(() => {
    const el = hostRef.current;
    if (!el || !isHeld) return;
    if (controlled) el.setAttribute('data-dragged', '');
    const centre = () => {
      if (sessionRef.current) return;
      const rect = el.getBoundingClientRect();
      setPointerVars(el, rect.left + rect.width / 2, rect.top + rect.height / 2);
    };
    centre();
    window.addEventListener('resize', centre);
    return () => {
      window.removeEventListener('resize', centre);
      if (controlled) el.removeAttribute('data-dragged');
    };
  }, [isHeld]);

  const ghost = (
    <span data-slot="drag-ghost" aria-hidden>
      {}
      <Button size="mini" type="button">
        <Move />
      </Button>
    </span>
  );

  const hostProps = {
    ref: hostRef,
    'data-slot': 'draggable',
    role: 'button',
    tabIndex: disabled ? -1 : 0,
    'aria-disabled': disabled || undefined,
    'data-disabled': disabled || undefined,
    className: cn(draggableVariants(), className),
    onPointerDown: handlePointerDown,
  };

  if (asChild) {
    return (
      <Slot {...hostProps} {...props}>
        <Slottable>{children}</Slottable>
        {isHeld ? ghost : null}
      </Slot>
    );
  }

  return (
    <div {...hostProps} {...props}>
      {children}
      {isHeld ? ghost : null}
    </div>
  );
}

Draggable.displayName = 'Draggable';

export { Draggable, draggableVariants };
