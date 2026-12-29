'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Icon } from './icon';

import { cn } from '../../lib/utils';
import { useDevicePortal, useIsMobile } from '../../hooks/use-mobile';
import { useSwipeDismiss } from '../../hooks/use-swipe-dismiss';
import { useEdgeSwipeOpen } from '../../hooks/use-edge-swipe-open';
import {
  ModalProvider,
  ModalTrigger,
  ModalPortal,
  ModalOverlay,
  ModalContent,
  ModalClose,
  ModalTitle,
  ModalDescription,
  useModalContext,
} from '../../lib/modal';

import './scrollbar.css';

function Sheet({
  open,
  defaultOpen,
  onOpenChange,
  children,
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
}) {
  return (
    <ModalProvider role="dialog" open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {children}
    </ModalProvider>
  );
}

function SheetPortal({
  container,
  children,
}: {
  container?: Element | DocumentFragment | null;
  children?: React.ReactNode;
}) {
  return <ModalPortal container={container}>{children}</ModalPortal>;
}

const SheetTrigger = ModalTrigger;
const SheetClose = ModalClose;

const SheetEdgeTrigger = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    side?: 'left' | 'right';
    height?: 'full' | 'tall' | 'medium' | 'short';
  }
>(({ side = 'right', height = 'full', className, ...props }, ref) => {
  const { isOpen, open } = useModalContext();
  const isMobile = useIsMobile();
  const portalContainer = useDevicePortal();
  const onPointerDown = useEdgeSwipeOpen({ side, onOpen: open });
  if (!isMobile || isOpen) return null;
  const edgeClass = side === 'left' ? 'left-0' : 'right-0';
  return (
    <ModalPortal container={portalContainer}>
      <div
        ref={ref}
        role="button"
        tabIndex={0}
        data-side={side}
        data-pds-sheet-edge="true"
        aria-label={props['aria-label'] ?? `Open sheet from the ${side} edge`}
        className={cn(
          'fixed z-50 w-[var(--touch-min)] touch-pan-y group outline-none',
          height === 'full'
            ? 'inset-y-0'
            : height === 'tall'
              ? '[top:10%] [bottom:10%]'
              : height === 'medium'
                ? '[top:20%] [bottom:20%]'
                : '[top:30%] [bottom:30%]',
          edgeClass,
          className,
        )}
        {...props}
        onPointerDown={onPointerDown}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            open();
          }
        }}
      >
        <span
          aria-hidden="true"
          data-pds-sheet-edge-bar="true"
          className={cn(
            'absolute inset-y-0 w-[var(--dim-sss)] bg-foreground opacity-40 transition-opacity group-active:opacity-70',

            side === 'left' ? 'rounded-e-lg' : 'rounded-s-lg',
            edgeClass,
          )}
        />
      </div>
    </ModalPortal>
  );
});
SheetEdgeTrigger.displayName = 'SheetEdgeTrigger';

const SheetOverlay = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <ModalOverlay
      className={cn(
        'fixed inset-0 z-50 bg-scrim  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
        className,
      )}
      {...props}
      ref={ref}
    />
  ),
);
SheetOverlay.displayName = 'SheetOverlay';

const sheetVariants = cva(
  'fixed z-50 flex flex-col gap-4 bg-background p-6 shadow-lg [border-color:var(--pds-container-border-color)] transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out overflow-y-auto overflow-x-hidden pds-scrollbar',
  {
    variants: {
      size: {
        default:
          '[--sheet-panel-width:var(--sheet-width)] [--sheet-panel-cap:var(--sheet-width-max)]',

        large:
          '[--sheet-panel-width:var(--sheet-width-large)] [--sheet-panel-cap:var(--sheet-width-large)]',
      },

      side: {
        top: 'inset-x-0 top-0 border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top',
        bottom:
          'inset-x-0 bottom-0 border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom',
        left: 'left-0 [width:var(--sheet-panel-width)] [max-width:var(--sheet-panel-cap)] border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left',
        right:
          'right-0 [width:var(--sheet-panel-width)] [max-width:var(--sheet-panel-cap)] border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right',
      },

      inset: { true: '', false: '' },

      height: { full: '', tall: '', medium: '', short: '' },
    },

    defaultVariants: {
      side: 'right',
      size: 'default',
      inset: false,
      height: 'full',
    },
    compoundVariants: [
      { side: 'left', inset: false, height: 'full', class: 'inset-y-0 h-full' },
      { side: 'right', inset: false, height: 'full', class: 'inset-y-0 h-full' },

      {
        side: 'left',
        inset: true,
        height: 'full',
        class:
          'h-auto [top:var(--sheet-inset-top,0)] [bottom:var(--sheet-inset-bottom,0)] rounded-e-lg',
      },
      {
        side: 'right',
        inset: true,
        height: 'full',
        class:
          'h-auto [top:var(--sheet-inset-top,0)] [bottom:var(--sheet-inset-bottom,0)] rounded-s-lg',
      },

      { side: 'left', height: 'tall', class: 'h-auto [top:10%] [bottom:10%] rounded-e-lg' },
      { side: 'right', height: 'tall', class: 'h-auto [top:10%] [bottom:10%] rounded-s-lg' },
      { side: 'left', height: 'medium', class: 'h-auto [top:20%] [bottom:20%] rounded-e-lg' },
      { side: 'right', height: 'medium', class: 'h-auto [top:20%] [bottom:20%] rounded-s-lg' },
      { side: 'left', height: 'short', class: 'h-auto [top:30%] [bottom:30%] rounded-e-lg' },
      { side: 'right', height: 'short', class: 'h-auto [top:30%] [bottom:30%] rounded-s-lg' },
    ],
  },
);

interface SheetContentProps
  extends React.ComponentPropsWithoutRef<'div'>,
    VariantProps<typeof sheetVariants> {
  coverage?: number;
  children?: React.ReactNode;
}

const SheetContent = React.forwardRef<HTMLDivElement, SheetContentProps>(
  (
    { side = 'right', size, inset, height, coverage, style, className, children, ...props },
    ref,
  ) => {
    const closeRef = React.useRef<HTMLButtonElement>(null);
    const onPanelPointerDown = useSwipeDismiss({
      side: side ?? 'right',

      onDismiss: () => closeRef.current?.click(),
    });
    return (
      <ModalPortal container={useDevicePortal()}>
        <SheetOverlay />
        <ModalContent
          ref={ref}
          data-size={size}
          className={cn(sheetVariants({ side, size, inset: inset === true, height }), className)}
          style={
            coverage == null
              ? style
              : ({
                  ...style,
                  '--sheet-width': coverage + '%',
                  '--sheet-panel-cap': 'none',
                } as React.CSSProperties)
          }
          onPointerDown={onPanelPointerDown}
          {...props}
        >
          <ModalClose
            ref={closeRef}
            className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary"
          >
            <Icon name="x" size="mini" />
            <span className="sr-only">Close</span>
          </ModalClose>
          {children}
        </ModalContent>
      </ModalPortal>
    );
  },
);
SheetContent.displayName = 'SheetContent';

const SheetHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('flex flex-col space-y-2 text-center sm:text-left', className)} {...props} />
);
SheetHeader.displayName = 'SheetHeader';

const SheetFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2', className)}
    {...props}
  />
);
SheetFooter.displayName = 'SheetFooter';

const SheetTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <ModalTitle
      ref={ref}
      className={cn('text-lg font-semibold text-foreground', className)}
      {...props}
    />
  ),
);
SheetTitle.displayName = 'SheetTitle';

const SheetDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <ModalDescription
    ref={ref}
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
));
SheetDescription.displayName = 'SheetDescription';

export {
  Sheet,
  SheetPortal,
  SheetOverlay,
  SheetTrigger,
  SheetClose,
  SheetEdgeTrigger,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
};
