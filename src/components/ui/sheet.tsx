'use client';

import * as React from 'react';
import * as SheetPrimitive from '@radix-ui/react-dialog';
import { cva, type VariantProps } from 'class-variance-authority';
import { X } from 'lucide-react';

import { cn } from '../../lib/utils';
import { useDevicePortal } from '../../hooks/use-mobile';
import { useSwipeDismiss } from '../../hooks/use-swipe-dismiss';

import './scrollbar.css';

const Sheet = SheetPrimitive.Root;

const SheetTrigger = SheetPrimitive.Trigger;

const SheetClose = SheetPrimitive.Close;

const SheetPortal = SheetPrimitive.Portal;

const SheetOverlay = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <SheetPrimitive.Overlay
    className={cn(
      'fixed inset-0 z-50 bg-scrim  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
      className,
    )}
    {...props}
    ref={ref}
  />
));
SheetOverlay.displayName = SheetPrimitive.Overlay.displayName;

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
    },

    defaultVariants: {
      side: 'right',
      size: 'default',
      inset: false,
    },
    compoundVariants: [
      { side: 'left', inset: false, class: 'inset-y-0 h-full' },
      { side: 'right', inset: false, class: 'inset-y-0 h-full' },

      {
        side: 'left',
        inset: true,
        class:
          'h-auto [top:var(--sheet-inset-top,0)] [bottom:var(--sheet-inset-bottom,0)] rounded-e-lg',
      },
      {
        side: 'right',
        inset: true,
        class:
          'h-auto [top:var(--sheet-inset-top,0)] [bottom:var(--sheet-inset-bottom,0)] rounded-s-lg',
      },
    ],
  },
);

interface SheetContentProps
  extends React.ComponentPropsWithoutRef<typeof SheetPrimitive.Content>,
    VariantProps<typeof sheetVariants> {
  coverage?: number;
}

const SheetContent = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Content>,
  SheetContentProps
>(({ side = 'right', size, inset, coverage, style, className, children, ...props }, ref) => {
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const onPanelPointerDown = useSwipeDismiss({
    side: side ?? 'right',

    onDismiss: () => closeRef.current?.click(),
  });
  return (
    <SheetPortal container={useDevicePortal()}>
      <SheetOverlay />
      <SheetPrimitive.Content
        ref={ref}
        data-size={size}
        className={cn(sheetVariants({ side, size, inset: inset === true }), className)}
        style={
          coverage == null
            ? style
            : ({
                ...style,
                '--sheet-width': `${coverage}%`,
                '--sheet-panel-cap': 'none',
              } as React.CSSProperties)
        }
        onPointerDown={onPanelPointerDown}
        {...props}
      >
        <SheetPrimitive.Close
          ref={closeRef}
          className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary"
        >
          <X className="size-[var(--dim-mmmm)]" />
          <span className="sr-only">Close</span>
        </SheetPrimitive.Close>
        {children}
      </SheetPrimitive.Content>
    </SheetPortal>
  );
});
SheetContent.displayName = SheetPrimitive.Content.displayName;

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

const SheetTitle = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Title>
>(({ className, ...props }, ref) => (
  <SheetPrimitive.Title
    ref={ref}
    className={cn('text-lg font-semibold text-foreground', className)}
    {...props}
  />
));
SheetTitle.displayName = SheetPrimitive.Title.displayName;

const SheetDescription = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Description>
>(({ className, ...props }, ref) => (
  <SheetPrimitive.Description
    ref={ref}
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
));
SheetDescription.displayName = SheetPrimitive.Description.displayName;

export {
  Sheet,
  SheetPortal,
  SheetOverlay,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
};
