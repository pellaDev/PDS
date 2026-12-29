import { jsx, jsxs } from "react/jsx-runtime";
import * as React from "react";
import { cn } from "../../lib/utils";
import { useDevicePortal } from "../../hooks/use-mobile";
import { useSwipeDismiss } from "../../hooks/use-swipe-dismiss";
import {
  ModalProvider,
  ModalTrigger,
  ModalPortal,
  ModalOverlay,
  ModalContent,
  ModalClose,
  ModalTitle,
  ModalDescription,
  useModalContext
} from "../../lib/modal";
import "./drawer.css";
function Drawer({
  open,
  defaultOpen,
  onOpenChange,
  shouldScaleBackground,
  children
}) {
  return /* @__PURE__ */ jsx(ModalProvider, { role: "dialog", open, defaultOpen, onOpenChange, children });
}
Drawer.displayName = "Drawer";
const DrawerTrigger = ModalTrigger;
function DrawerPortal({
  container,
  children
}) {
  return /* @__PURE__ */ jsx(ModalPortal, { container, children });
}
const DrawerClose = ModalClose;
const DrawerOverlay = React.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx(
    ModalOverlay,
    {
      ref,
      className: cn("pds-drawer-overlay fixed inset-0 z-50 bg-scrim", className),
      ...props
    }
  )
);
DrawerOverlay.displayName = "DrawerOverlay";
const DrawerContent = React.forwardRef(({ className, children, ...props }, ref) => {
  const { close } = useModalContext();
  const onPanelPointerDown = useSwipeDismiss({ side: "bottom", onDismiss: close });
  const devicePortal = useDevicePortal();
  React.useLayoutEffect(() => {
    const layer = devicePortal;
    if (!layer) return;
    if (layer.getBoundingClientRect().bottom <= window.innerHeight) return;
    layer.scrollIntoView({ block: "end" });
  }, [devicePortal]);
  return /* @__PURE__ */ jsxs(DrawerPortal, { container: devicePortal, children: [
    /* @__PURE__ */ jsx(DrawerOverlay, {}),
    /* @__PURE__ */ jsxs(
      ModalContent,
      {
        ref,
        className: cn(
          "pds-drawer-panel fixed inset-x-0 bottom-0 z-50 mt-24 flex h-auto flex-col gap-[var(--dim-s)] px-[var(--dim-mm)] py-[var(--dim-m)] rounded-t-[10px] border [border-color:var(--pds-container-border-color)] bg-background",
          className
        ),
        onPointerDown: onPanelPointerDown,
        ...props,
        children: [
          /* @__PURE__ */ jsx("div", { className: "mx-auto h-2 w-[100px] rounded-full bg-muted" }),
          " ",
          children
        ]
      }
    )
  ] });
});
DrawerContent.displayName = "DrawerContent";
const DrawerHeader = ({ className, ...props }) => /* @__PURE__ */ jsx("div", { className: cn("grid gap-1.5 p-4 text-center sm:text-left", className), ...props });
DrawerHeader.displayName = "DrawerHeader";
const DrawerFooter = ({ className, ...props }) => /* @__PURE__ */ jsx("div", { className: cn("mt-auto flex flex-col gap-2 p-4", className), ...props });
DrawerFooter.displayName = "DrawerFooter";
const DrawerTitle = React.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx(
    ModalTitle,
    {
      ref,
      className: cn("text-lg font-semibold leading-none tracking-tight", className),
      ...props
    }
  )
);
DrawerTitle.displayName = "DrawerTitle";
const DrawerDescription = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  ModalDescription,
  {
    ref,
    className: cn("text-sm text-muted-foreground", className),
    ...props
  }
));
DrawerDescription.displayName = "DrawerDescription";
export {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger
};
