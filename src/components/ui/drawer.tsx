import * as React from 'react';

import { cn } from '../../lib/utils';
import { useDevicePortal } from '../../hooks/use-mobile';
import { useSwipeDismiss } from '../../hooks/use-swipe-dismiss';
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

import './drawer.css';

function Drawer({
  open,
  defaultOpen,
  onOpenChange,
  shouldScaleBackground,
  children,
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  shouldScaleBackground?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <ModalProvider role="dialog" open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {children}
    </ModalProvider>
  );
}
Drawer.displayName = 'Drawer';

const DrawerTrigger = ModalTrigger;

function DrawerPortal({
  container,
  children,
}: {
  container?: Element | DocumentFragment | null;
  children?: React.ReactNode;
}) {
  return <ModalPortal container={container}>{children}</ModalPortal>;
}

const DrawerClose = ModalClose;

const DrawerOverlay = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <ModalOverlay
      ref={ref}
      className={cn('pds-drawer-overlay fixed inset-0 z-50 bg-scrim', className)}
      {...props}
    />
  ),
);
DrawerOverlay.displayName = 'DrawerOverlay';

const DrawerContent = React.forwardRef<
  HTMLDivElement,
  React.PropsWithChildren<React.HTMLAttributes<HTMLDivElement>>
>(({ className, children, ...props }, ref) => {
  const { close } = useModalContext();

  const onPanelPointerDown = useSwipeDismiss({ side: 'bottom', onDismiss: close });
  const devicePortal = useDevicePortal();

  React.useLayoutEffect(() => {
    const layer = devicePortal;
    if (!layer) return;
    if (layer.getBoundingClientRect().bottom <= window.innerHeight) return;
    layer.scrollIntoView({ block: 'end' });
  }, [devicePortal]);
  return (
    <DrawerPortal container={devicePortal}>
      <DrawerOverlay />
      <ModalContent
        ref={ref}
        className={cn(
          'pds-drawer-panel fixed inset-x-0 bottom-0 z-50 mt-24 flex h-auto flex-col gap-[var(--dim-s)] px-[var(--dim-mm)] py-[var(--dim-m)] rounded-t-[10px] border [border-color:var(--pds-container-border-color)] bg-background',
          className,
        )}
        onPointerDown={onPanelPointerDown}
        {...props}
      >
        <div className="mx-auto h-2 w-[100px] rounded-full bg-muted" /> {}
        {children}
      </ModalContent>
    </DrawerPortal>
  );
});
DrawerContent.displayName = 'DrawerContent';

const DrawerHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('grid gap-1.5 p-4 text-center sm:text-left', className)} {...props} />
);
DrawerHeader.displayName = 'DrawerHeader';

const DrawerFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('mt-auto flex flex-col gap-2 p-4', className)} {...props} />
);
DrawerFooter.displayName = 'DrawerFooter';

const DrawerTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <ModalTitle
      ref={ref}
      className={cn('text-lg font-semibold leading-none tracking-tight', className)}
      {...props}
    />
  ),
);
DrawerTitle.displayName = 'DrawerTitle';

const DrawerDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <ModalDescription
    ref={ref}
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
));
DrawerDescription.displayName = 'DrawerDescription';

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
};
