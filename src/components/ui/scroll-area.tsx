import * as React from 'react';

import { cn } from '../../lib/utils';
import { useIsMobile } from '../../hooks/use-mobile';
import { useOverflowSignal } from '../../hooks/use-overflow-signal';
import './scroll-area.css';

const IDLE_MS = 1200;

function useFingerDrag() {
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const isMobile = useIsMobile();

  const start = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isMobile || event.button !== 0) return;

    const target = event.target as HTMLElement | null;
    if (target?.closest('button, a, input, textarea, select, [contenteditable="true"]')) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      left: viewport.scrollLeft,
      top: viewport.scrollTop,
    };
  };

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.scrollLeft = drag.current.left - (event.clientX - drag.current.x);
    viewport.scrollTop = drag.current.top - (event.clientY - drag.current.y);
  };

  const end = () => {
    drag.current = null;
  };

  return { viewportRef, start, move, end, isMobile };
}

const ScrollAreaViewportContext =
  React.createContext<React.RefObject<HTMLDivElement | null> | null>(null);

type ScrollAreaProps = React.ComponentPropsWithoutRef<'div'> & {
  rail?: 'hover' | 'always';
};

const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>((props, ref) => {
  const { className, children, rail = 'hover', ...rest } = props;
  const [scrolling, setScrolling] = React.useState(false);
  const idle = React.useRef<number | undefined>(undefined);
  const { viewportRef, start, move, end, isMobile } = useFingerDrag();

  const rootRef = React.useRef<HTMLDivElement>(null);
  useOverflowSignal(viewportRef, rootRef);
  const setRootRef = (node: HTMLDivElement | null) => {
    rootRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  const onScroll = () => {
    setScrolling(true);
    window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => setScrolling(false), IDLE_MS);
  };

  React.useEffect(() => () => window.clearTimeout(idle.current), []);

  return (
    <ScrollAreaViewportContext.Provider value={viewportRef}>
      <div
        ref={setRootRef}
        data-slot="scroll-area"
        data-scrolling={scrolling ? 'true' : 'false'}
        data-rail={rail === 'always' ? 'always' : undefined}
        className={cn('relative overflow-hidden', className)}
        {...(rest as React.HTMLAttributes<HTMLDivElement>)}
      >
        <div
          ref={viewportRef}
          className={cn('h-full w-full rounded-[inherit]', isMobile && 'select-none')}
          style={{ overflow: 'auto', scrollbarWidth: 'none' }}
          onScroll={onScroll}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
        >
          {children}
        </div>
        {}
        <ScrollBar scrolling={scrolling} />
      </div>
    </ScrollAreaViewportContext.Provider>
  );
});
ScrollArea.displayName = 'ScrollArea';

type ScrollBarProps = React.ComponentPropsWithoutRef<'div'> & {
  orientation?: 'vertical' | 'horizontal';

  scrolling?: boolean;
};

const ScrollBar = React.forwardRef<HTMLDivElement, ScrollBarProps>((props, ref) => {
  const { className, orientation = 'vertical', scrolling, ...rest } = props;
  const viewportRef = React.useContext(ScrollAreaViewportContext);
  const vertical = orientation === 'vertical';
  const [thumb, setThumb] = React.useState({ size: 0, pos: 0 });
  const drag = React.useRef<{ x: number; y: number; left: number; top: number } | null>(null);

  const measure = React.useCallback(() => {
    const viewport = viewportRef?.current;
    if (!viewport) return;
    const track = vertical ? viewport.clientHeight : viewport.clientWidth;
    const extent = vertical ? viewport.scrollHeight : viewport.scrollWidth;
    if (extent <= track) {
      setThumb({ size: track, pos: 0 });
      return;
    }
    const size = (track / extent) * track;
    const maxPos = track - size;
    const scrollPos = vertical ? viewport.scrollTop : viewport.scrollLeft;
    setThumb({ size, pos: (scrollPos / (extent - track)) * maxPos });
  }, [viewportRef, vertical]);

  React.useEffect(() => {
    measure();
    const viewport = viewportRef?.current;
    if (!viewport) return;
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    viewport.addEventListener('scroll', measure, { passive: true });
    return () => {
      observer.disconnect();
      viewport.removeEventListener('scroll', measure);
    };
  }, [measure, viewportRef]);

  const onThumbDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const viewport = viewportRef?.current;
    if (!viewport) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      left: viewport.scrollLeft,
      top: viewport.scrollTop,
    };
  };

  const onThumbMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const viewport = viewportRef?.current;
    if (!viewport) return;
    if (vertical) {
      const scale = viewport.clientHeight > 0 ? viewport.scrollHeight / viewport.clientHeight : 1;
      viewport.scrollTop = drag.current.top + (event.clientY - drag.current.y) * scale;
    } else {
      const scale = viewport.clientWidth > 0 ? viewport.scrollWidth / viewport.clientWidth : 1;
      viewport.scrollLeft = drag.current.left + (event.clientX - drag.current.x) * scale;
    }
  };

  const onThumbEnd = () => {
    drag.current = null;
  };

  return (
    <div
      ref={ref}
      data-slot="scroll-area-scrollbar"
      data-scrolling={scrolling ? 'true' : 'false'}
      className={cn(
        'flex touch-none select-none transition-colors',
        orientation === 'vertical' && 'h-full w-2.5 border-l border-l-transparent p-[1px]',
        orientation === 'horizontal' && 'h-2.5 flex-col border-t border-t-transparent p-[1px]',
        className,
      )}
      style={
        vertical
          ? { position: 'absolute', right: 0, top: 0 }
          : { position: 'absolute', left: 0, right: 0, bottom: 0 }
      }
      {...(rest as React.HTMLAttributes<HTMLDivElement>)}
      onPointerDown={onThumbDown}
      onPointerMove={onThumbMove}
      onPointerUp={onThumbEnd}
      onPointerCancel={onThumbEnd}
    >
      {}
      <div
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-full"
        style={
          vertical
            ? {
                position: 'absolute',
                left: 0,
                right: 0,
                top: thumb.pos + 'px',
                height: thumb.size + 'px',
              }
            : {
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: thumb.pos + 'px',
                width: thumb.size + 'px',
              }
        }
      />
    </div>
  );
});
ScrollBar.displayName = 'ScrollBar';

export { ScrollArea, ScrollBar };
