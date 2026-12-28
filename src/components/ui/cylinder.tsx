'use client';

import * as React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../../lib/utils';
import './cylinder.css';

const cylinderVariants = cva('pds-cylinder w-full', {
  variants: {
    size: {
      mini: '[--pds-control-min:auto]',

      small: '',
    },
  },
  defaultVariants: { size: 'small' },
});

type CylinderVariants = VariantProps<typeof cylinderVariants>;

export type CylinderOption = {
  value: string;
  label: string;
};

export interface CylinderProps extends React.HTMLAttributes<HTMLDivElement>, CylinderVariants {
  options: CylinderOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
}

function useControllableState<T>(props: {
  prop: T | undefined;
  defaultProp: T;
  onChange?: (state: T) => void;
}): [T, (next: T | ((prev: T) => T)) => void] {
  const { prop, defaultProp, onChange } = props;
  const [uncontrolled, setUncontrolled] = React.useState<T>(defaultProp);
  const isControlled = prop !== undefined;
  const value = isControlled ? (prop as T) : uncontrolled;
  const valueRef = React.useRef(value);
  const onChangeRef = React.useRef(onChange);
  React.useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  React.useEffect(() => {
    valueRef.current = value;
  }, [value]);
  const setValue = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === 'function' ? (next as (prev: T) => T)(valueRef.current) : next;
      valueRef.current = resolved;
      if (!isControlled) setUncontrolled(resolved);
      if (resolved !== (prop as T)) onChangeRef.current?.(resolved);
    },
    [isControlled, prop],
  );
  return [value, setValue];
}

function wrapIndex(index: number, count: number): number {
  return ((index % count) + count) % count;
}

export function Cylinder({
  className,
  size,
  options,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  disabled,
  ...rest
}: CylinderProps) {
  const [currentValue, setCurrentValue] = useControllableState<string>({
    prop: value,
    defaultProp: defaultValue ?? options[0]?.value ?? '',
    onChange: onValueChange,
  });
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    prop: open,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange,
  });

  const selectedIndex = React.useMemo(() => {
    const found = options.findIndex((option) => option.value === currentValue);
    return found >= 0 ? found : 0;
  }, [options, currentValue]);
  const currentLabel = options[selectedIndex]?.label ?? currentValue;
  const isDisabled = disabled ?? false;
  const effectiveOpen = isOpen && !isDisabled && options.length > 0;

  const [browsingIndex, setBrowsingIndex] = React.useState(selectedIndex);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const prevOpenRef = React.useRef(isOpen);
  const dragRef = React.useRef<{
    pointerId: number | null;
    anchorY: number | null;
    active: boolean;
  }>({ pointerId: null, anchorY: null, active: false });
  const draggedRef = React.useRef(false);

  React.useEffect(() => {
    if (isOpen && !prevOpenRef.current) {
      setBrowsingIndex(selectedIndex);
      const middle = panelRef.current?.querySelector(
        '[data-position="middle"]',
      ) as HTMLElement | null;
      middle?.focus();
    }
    prevOpenRef.current = isOpen;
  }, [isOpen, selectedIndex]);

  const close = React.useCallback(() => {
    setBrowsingIndex(selectedIndex);
    setIsOpen(false);
  }, [selectedIndex, setIsOpen]);

  const toggleOpen = React.useCallback(() => {
    if (isDisabled || options.length === 0) return;
    const next = !isOpen;
    if (next) setBrowsingIndex(selectedIndex);
    setIsOpen(next);
  }, [isDisabled, isOpen, options.length, selectedIndex, setIsOpen]);

  React.useEffect(() => {
    if (!effectiveOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [effectiveOpen, close]);

  const stepBy = React.useCallback(
    (delta: number) => {
      if (options.length === 0) return;
      setBrowsingIndex((prev) => wrapIndex(prev + delta, options.length));
    },
    [options.length],
  );

  const selectOption = React.useCallback(
    (index: number) => {
      const option = options[index];
      if (!option) return;
      setBrowsingIndex(index);
      setCurrentValue(option.value);
      setIsOpen(false);
    },
    [options, setCurrentValue, setIsOpen],
  );

  React.useEffect(() => {
    if (!effectiveOpen) return;
    const panel = panelRef.current;
    if (!panel) return;
    const onWheel = (event: WheelEvent) => {
      if (isDisabled || options.length === 0) return;
      event.preventDefault();

      if (event.deltaY > 0) stepBy(1);
      else if (event.deltaY < 0) stepBy(-1);
    };
    panel.addEventListener('wheel', onWheel, { passive: false });
    return () => panel.removeEventListener('wheel', onWheel);
  }, [effectiveOpen, isDisabled, options.length, stepBy]);

  const rowHeight = () => {
    const row = panelRef.current?.querySelector('.pds-cylinder-row');
    const height = row?.getBoundingClientRect().height ?? 0;
    return height > 0 ? height : 0;
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (isDisabled) return;
    draggedRef.current = false;
    dragRef.current = { pointerId: event.pointerId, anchorY: event.clientY, active: true };
    try {
      panelRef.current?.setPointerCapture(event.pointerId);
    } catch {}
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.anchorY === null || drag.pointerId !== event.pointerId) return;
    const threshold = rowHeight() / 2;
    if (threshold <= 0) return;
    let dy = event.clientY - drag.anchorY;
    while (dy >= threshold) {
      stepBy(1);
      draggedRef.current = true;
      drag.anchorY = event.clientY;
      dy = event.clientY - drag.anchorY;
    }
    while (dy <= -threshold) {
      stepBy(-1);
      draggedRef.current = true;
      drag.anchorY = event.clientY;
      dy = event.clientY - drag.anchorY;
    }
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current.pointerId === event.pointerId) {
      try {
        panelRef.current?.releasePointerCapture(event.pointerId);
      } catch {}
      dragRef.current = { pointerId: null, anchorY: null, active: false };
    }
  };

  const onKeyDownPanel = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      stepBy(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      stepBy(-1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      if (options.length > 0) setBrowsingIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      if (options.length > 0) setBrowsingIndex(options.length - 1);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  };

  const panelId = React.useId();

  const rows =
    options.length > 0
      ? [
          { position: 'ghost-above', index: wrapIndex(browsingIndex - 2, options.length) },
          { position: 'above', index: wrapIndex(browsingIndex - 1, options.length) },
          { position: 'middle', index: browsingIndex },
          { position: 'below', index: wrapIndex(browsingIndex + 1, options.length) },
          { position: 'ghost-below', index: wrapIndex(browsingIndex + 2, options.length) },
        ]
      : [];

  return (
    <div
      ref={rootRef}
      data-slot="cylinder"
      data-size={size}
      data-state={effectiveOpen ? 'open' : 'closed'}
      className={cn(cylinderVariants({ size, className }))}
      {...rest}
    >
      <button
        type="button"
        className="pds-cylinder-bar"
        aria-haspopup="listbox"
        aria-expanded={effectiveOpen}
        aria-controls={panelId}
        aria-label={currentLabel}
        disabled={isDisabled || options.length === 0}
        onClick={toggleOpen}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && effectiveOpen) {
            event.preventDefault();
            close();
          }
        }}
      >
        <span className="pds-cylinder-dot" aria-hidden="true" />
        <span className="pds-cylinder-label">{currentLabel}</span>
        <span className="pds-cylinder-dot" aria-hidden="true" />
        <span className="pds-cylinder-indicator" aria-hidden="true">
          <ChevronUp className="size-[var(--dim-mmmm)] shrink-0" />
          <ChevronDown className="size-[var(--dim-mmmm)] shrink-0" />
        </span>
      </button>
      {effectiveOpen ? (
        <div
          ref={panelRef}
          id={panelId}
          role="listbox"
          aria-label="Cylinder options"
          className="pds-cylinder-panel"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={onKeyDownPanel}
        >
          <div className="pds-cylinder-track">
            {rows.map((row) => {
              const option = options[row.index];
              const isActive = row.position === 'middle';
              return (
                <div
                  key={row.position}
                  data-position={row.position}
                  role="option"
                  aria-selected={isActive}
                  data-selected={isActive ? 'true' : 'false'}
                  tabIndex={0}
                  className="pds-cylinder-row"
                  onClick={() => {
                    if (draggedRef.current) {
                      draggedRef.current = false;
                      return;
                    }
                    selectOption(row.index);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      selectOption(row.index);
                    }
                  }}
                >
                  <span className="pds-cylinder-dot" aria-hidden="true" />
                  <span className="pds-cylinder-row-label">{option.label}</span>
                  <span className="pds-cylinder-dot" aria-hidden="true" />
                  {isActive ? (
                    <span className="pds-cylinder-indicator" aria-hidden="true">
                      <ChevronUp className="size-[var(--dim-mmmm)] shrink-0" />
                      <ChevronDown className="size-[var(--dim-mmmm)] shrink-0" />
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export { cylinderVariants };
