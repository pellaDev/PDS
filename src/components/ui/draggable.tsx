import * as React from 'react';
import { Slot, Slottable } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { Move } from 'lucide-react';

import { cn } from '../../lib/utils';
import { Button } from './button';
import './draggable.css';

export type DraggableDirection = 'up' | 'down' | 'left' | 'right';

export interface DraggableMoveInfo {
  x: number;
  y: number;
}

export interface DraggableDropInfo extends DraggableMoveInfo {
  direction: DraggableDirection;

  dropped: boolean;

  zone?: string;
}

export interface DraggableZoneInfo {
  zone: string;
}

export interface DraggableDropInInfo {
  item: string;
  x: number;
  y: number;
  direction: DraggableDirection;
}

type Box = { left: number; top: number; right: number; bottom: number };

interface ZoneRecord {
  el: Element;
  id: string;
  label: string;
  rect: DOMRect | null;
  onDropIn?: (info: DraggableDropInInfo) => void;
}

const zoneRegistry = new Map<Element, ZoneRecord>();
const zoneObserver =
  typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => refreshZoneRects()) : null;

function refreshZoneRects() {
  for (const record of zoneRegistry.values()) {
    record.rect = record.el.getBoundingClientRect();
    zoneObserver?.observe(record.el);
  }
}

function overlapArea(box: Box, rect: DOMRect) {
  const width = Math.min(box.right, rect.right) - Math.max(box.left, rect.left);
  const height = Math.min(box.bottom, rect.bottom) - Math.max(box.top, rect.top);
  return width > 0 && height > 0 ? width * height : 0;
}

function zoneUnder(box: Box): ZoneRecord | null {
  let best: ZoneRecord | null = null;
  let bestArea = 0;
  for (const record of zoneRegistry.values()) {
    if (!record.rect) continue;
    const area = overlapArea(box, record.rect);
    if (area > bestArea) {
      best = record;
      bestArea = area;
    }
  }
  return best;
}

function tokenPx(el: Element, name: string) {
  const raw = getComputedStyle(el).getPropertyValue(name).trim();
  const value = Number.parseFloat(raw);
  if (!Number.isFinite(value)) return 0;
  if (raw.endsWith('rem')) {
    const root = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    return Number.isFinite(root) ? value * root : value * 16;
  }
  return value;
}

function directionOf(x: number, y: number): DraggableDirection {
  return Math.abs(x) >= Math.abs(y) ? (x >= 0 ? 'right' : 'left') : y >= 0 ? 'down' : 'up';
}

let liveNode: HTMLElement | null = null;

function liveRegion(): HTMLElement | null {
  if (typeof document === 'undefined' || !document.body) return null;
  if (liveNode && liveNode.isConnected) return liveNode;
  const node = document.createElement('div');
  node.id = 'pds-drag-live';
  node.setAttribute('aria-live', 'polite');
  node.setAttribute('aria-atomic', 'true');
  node.style.cssText =
    'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;';
  document.body.appendChild(node);
  liveNode = node;
  return node;
}

function announce(message: string) {
  const node = liveRegion();
  if (node) node.textContent = message;
}

interface DragSession {
  pointerId: number | null;
  startX: number;
  startY: number;
  clientX: number;
  clientY: number;
  scrollX: number;
  scrollY: number;
  initialRect: DOMRect;
  threshold: number;
  step: number;
  x: number;
  y: number;
  active: boolean;
  keyboard: boolean;
  over: ZoneRecord | null;
}

const dropzoneVariants = cva('pds-dropzone');

export interface DropzoneProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onDrop'> {
  id: string;

  onDropIn?: (info: DraggableDropInInfo) => void;
}

function Dropzone({ className, onDropIn, children, ...props }: DropzoneProps) {
  const zoneEl = React.useRef<HTMLElement | null>(null);
  const record = React.useRef<ZoneRecord>({
    el: null as unknown as Element,
    id: props.id,
    label: props['aria-label'] ?? props.id,
    rect: null,
    onDropIn,
  });

  React.useEffect(() => {
    const el = zoneEl.current;
    if (!el) return;
    record.current.el = el;
    zoneRegistry.set(el, record.current);
    zoneObserver?.observe(el);
    return () => {
      zoneRegistry.delete(el);
      el.removeAttribute('data-over');
      zoneObserver?.unobserve(el);
    };
  }, []);

  React.useEffect(() => {
    record.current.onDropIn = onDropIn;
    record.current.id = props.id;
    record.current.label = props['aria-label'] ?? props.id;
  });

  return (
    <div
      role={props['aria-label'] ? 'group' : undefined}
      {...props}
      ref={(el: HTMLElement | null) => {
        zoneEl.current = el;
      }}
      data-slot="dropzone"
      className={cn(dropzoneVariants(), className)}
    >
      {children}
    </div>
  );
}

Dropzone.displayName = 'Dropzone';

export interface DraggableProps
  extends Omit<
    React.HTMLAttributes<HTMLDivElement>,
    'onDragStart' | 'onDragEnd' | 'onDragOver' | 'onDragLeave'
  > {
  asChild?: boolean;

  held?: boolean;
  disabled?: boolean;

  onDragStart?: (info: DraggableMoveInfo) => void;

  onDragOver?: (info: DraggableZoneInfo) => void;

  onDragLeave?: (info: DraggableZoneInfo) => void;

  onDragEnd?: (info: DraggableDropInfo) => void;
}

const draggableVariants = cva('pds-draggable');

let autoId = 0;

function Draggable({
  asChild,
  held,
  disabled,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDragEnd,
  className,
  children,
  ...props
}: DraggableProps) {
  const hostRef = React.useRef<HTMLElement | null>(null);
  const sessionRef = React.useRef<DragSession | null>(null);
  const listenersRef = React.useRef<{
    move: (event: PointerEvent) => void;
    up: (event: PointerEvent) => void;
    cancel: (event: PointerEvent) => void;
  } | null>(null);
  const fallbackIdRef = React.useRef('');
  const [internalDragging, setInternalDragging] = React.useState(false);

  const controlled = held === true;
  const isDragging = controlled || internalDragging;

  function itemName() {
    const el = hostRef.current;
    const label = el?.getAttribute('aria-label');
    if (label) return label;
    if (el?.id) return el.id;
    return fallbackIdRef.current || 'item';
  }

  function hitBox(session: DragSession): Box {
    const rect = session.initialRect;

    return {
      left: rect.left + session.x,
      top: rect.top + session.y,
      right: rect.right + session.x,
      bottom: rect.bottom + session.y,
    };
  }

  function paint(session: DragSession) {
    const el = hostRef.current;
    if (!el) return;
    el.style.setProperty('--pds-drag-x', `${session.x + window.scrollX - session.scrollX}px`);
    el.style.setProperty('--pds-drag-y', `${session.y + window.scrollY - session.scrollY}px`);
    const box = hitBox(session);

    const px = session.keyboard ? (box.left + box.right) / 2 : session.clientX;
    const py = session.keyboard ? (box.top + box.bottom) / 2 : session.clientY;
    el.style.setProperty('--pds-drag-px', `${px}px`);
    el.style.setProperty('--pds-drag-py', `${py}px`);
  }

  function setOver(session: DragSession) {
    refreshZoneRects();
    const next = zoneUnder(hitBox(session));
    if (next === session.over) return;
    const previous = session.over;

    previous?.el.removeAttribute('data-over');
    next?.el.setAttribute('data-over', '');
    session.over = next;
    if (previous && previous !== next) onDragLeave?.({ zone: previous.id });
    if (next) {
      onDragOver?.({ zone: next.id });
      announce(`${itemName()} over ${next.label}`);
    }
  }

  function activate(session: DragSession) {
    if (session.active) return;
    session.active = true;
    hostRef.current?.setAttribute('data-dragged', '');
    setInternalDragging(true);
    onDragStart?.({ x: session.x, y: session.y });
    announce(`${itemName()} picked up`);
  }

  function detach() {
    const listeners = listenersRef.current;
    if (!listeners) return;
    window.removeEventListener('pointermove', listeners.move);
    window.removeEventListener('pointerup', listeners.up);
    window.removeEventListener('pointercancel', listeners.cancel);
    listenersRef.current = null;
  }

  function endSession(closure: { dropped: boolean }) {
    const session = sessionRef.current;
    if (!session) return;
    detach();
    sessionRef.current = null;
    const el = hostRef.current;

    if (session.active) {
      const previous = session.over;
      refreshZoneRects();
      session.over = zoneUnder(hitBox(session));
      if (previous && previous !== session.over) previous.el.removeAttribute('data-over');
    }
    if (session.over) session.over.el.removeAttribute('data-over');
    if (el) {
      el.removeAttribute('data-dragged');
      el.style.userSelect = '';
      el.style.removeProperty('--pds-drag-x');
      el.style.removeProperty('--pds-drag-y');
      el.style.removeProperty('--pds-drag-px');
      el.style.removeProperty('--pds-drag-py');
    }
    setInternalDragging(false);

    if (!session.active) return;
    const direction = directionOf(session.x, session.y);
    const info: DraggableDropInfo = {
      x: session.x,
      y: session.y,
      direction,
      dropped: closure.dropped,
      zone: session.over?.id,
    };
    if (closure.dropped && session.over) {
      session.over.onDropIn?.({
        item: el?.id || fallbackIdRef.current,
        x: session.x,
        y: session.y,
        direction,
      });
    }
    onDragEnd?.(info);
    announce(
      closure.dropped
        ? `${itemName()} ${session.over ? `dropped in ${session.over.label}` : 'released'}`
        : `${itemName()} returned`,
    );
  }

  function handleMove(event: PointerEvent) {
    const session = sessionRef.current;
    if (!session || session.keyboard || session.pointerId !== event.pointerId) return;
    session.clientX = event.clientX;
    session.clientY = event.clientY;
    const dx = event.clientX - session.startX;
    const dy = event.clientY - session.startY;
    if (!session.active) {
      if (Math.hypot(dx, dy) < session.threshold) return;
      session.x = dx;
      session.y = dy;
      activate(session);
    } else {
      session.x = dx;
      session.y = dy;
    }
    paint(session);
    setOver(session);
  }

  function handleUp(event: PointerEvent) {
    const session = sessionRef.current;
    if (!session || session.keyboard || session.pointerId !== event.pointerId) return;
    endSession({ dropped: true });
  }

  function handleCancel(event: PointerEvent) {
    const session = sessionRef.current;
    if (!session || session.keyboard || session.pointerId !== event.pointerId) return;
    endSession({ dropped: false });
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (disabled || controlled) return;

    if (sessionRef.current) return;
    if (event.button !== 0) return;

    const target = event.target as Element | null;
    if (target?.closest('button, a, input, textarea, select')) return;
    const el = hostRef.current;
    if (!el) return;
    sessionRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      clientX: event.clientX,
      clientY: event.clientY,
      scrollX: window.scrollX,
      scrollY: window.scrollY,
      initialRect: el.getBoundingClientRect(),
      threshold: tokenPx(el, '--dim-ss'),
      step: tokenPx(el, '--dim-s'),
      x: 0,
      y: 0,
      active: false,
      keyboard: false,
      over: null,
    };
    el.style.userSelect = 'none';
    const listeners = { move: handleMove, up: handleUp, cancel: handleCancel };
    listenersRef.current = listeners;
    window.addEventListener('pointermove', listeners.move);
    window.addEventListener('pointerup', listeners.up);
    window.addEventListener('pointercancel', listeners.cancel);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (disabled || controlled) return;
    const session = sessionRef.current;
    const el = hostRef.current;
    if (!el) return;

    if (event.key === 'Escape') {
      if (!session) return;
      event.preventDefault();
      endSession({ dropped: false });
      return;
    }

    if (!session) {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      sessionRef.current = {
        pointerId: null,
        startX: 0,
        startY: 0,
        clientX: 0,
        clientY: 0,
        scrollX: window.scrollX,
        scrollY: window.scrollY,
        initialRect: el.getBoundingClientRect(),
        threshold: 0,
        step: tokenPx(el, '--dim-s'),
        x: 0,
        y: 0,
        active: false,
        keyboard: true,
        over: null,
      };
      const started = sessionRef.current;
      el.style.userSelect = 'none';

      activate(started);
      paint(started);
      setOver(started);
      return;
    }

    if (!session.keyboard) return;

    if (event.key === 'Enter') {
      event.preventDefault();
      endSession({ dropped: true });
      return;
    }

    const step = session.step;
    switch (event.key) {
      case 'ArrowLeft':
        session.x -= step;
        break;
      case 'ArrowRight':
        session.x += step;
        break;
      case 'ArrowUp':
        session.y -= step;
        break;
      case 'ArrowDown':
        session.y += step;
        break;
      default:
        return;
    }
    event.preventDefault();
    paint(session);
    setOver(session);
  }

  function handleBlur() {
    const session = sessionRef.current;
    if (session?.keyboard) endSession({ dropped: false });
  }

  const endSessionRef = React.useRef(endSession);
  endSessionRef.current = endSession;
  React.useEffect(() => () => endSessionRef.current({ dropped: false }), []);

  React.useEffect(() => {
    const el = hostRef.current;
    if (!el || !isDragging) return;
    if (controlled && !sessionRef.current) el.setAttribute('data-dragged', '');
    const centre = () => {
      if (sessionRef.current) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--pds-drag-px', `${rect.left + rect.width / 2}px`);
      el.style.setProperty('--pds-drag-py', `${rect.top + rect.height / 2}px`);
    };
    centre();
    window.addEventListener('resize', centre);
    return () => {
      window.removeEventListener('resize', centre);
      if (controlled && !sessionRef.current) {
        el.removeAttribute('data-dragged');
        el.style.removeProperty('--pds-drag-px');
        el.style.removeProperty('--pds-drag-py');
      }
    };
  }, [isDragging]);

  if (!fallbackIdRef.current) {
    autoId += 1;
    fallbackIdRef.current = `pds-draggable-\${autoId}`;
  }

  const ghost = (
    <span data-slot="drag-ghost" aria-hidden>
      {}
      <Button size="mini" type="button" tabIndex={-1}>
        <Move />
      </Button>
    </span>
  );

  const hostProps = {
    ref: (el: HTMLElement | null) => {
      hostRef.current = el;
    },
    role: 'button',
    tabIndex: disabled ? -1 : 0,
    'aria-disabled': disabled || undefined,
    'data-disabled': disabled || undefined,
    className: cn(draggableVariants(), className),
    onPointerDown: handlePointerDown,
    onKeyDown: handleKeyDown,
    onBlur: handleBlur,
  };

  if (asChild) {
    return (
      <Slot {...hostProps} {...props}>
        <Slottable>{children}</Slottable>
        {isDragging ? ghost : null}
      </Slot>
    );
  }

  return (
    <div {...hostProps} data-slot="draggable" {...props}>
      {children}
      {isDragging ? ghost : null}
    </div>
  );
}

Draggable.displayName = 'Draggable';

export { Draggable, Dropzone, draggableVariants, dropzoneVariants };
