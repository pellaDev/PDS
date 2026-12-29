"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import * as React from "react";
import { cva } from "class-variance-authority";
import { Icon } from "./icon";
import { Slot } from "../../lib/slot";
import { cn } from "../../lib/utils";
import { usePdsConfig } from "../../config";
import tokens from "../../generated/tokens";
import { Button } from "./button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";
import { Separator } from "./separator";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetOverlay,
  SheetTitle,
  SheetTrigger
} from "./sheet";
import "./scrollbar.css";
import "./mobile-navigation-menu.css";
const MobileNavigationMenu = Sheet;
const MobileNavigationMenuTrigger = React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(SheetTrigger, { asChild: true, children: /* @__PURE__ */ jsx(
  Button,
  {
    ref,
    size: "large",
    shape: "icon",
    "data-slot": "mobile-navigation-menu-trigger",
    "aria-label": "Open navigation menu",
    className: cn("shrink-0", className),
    ...props,
    children: children ?? /* @__PURE__ */ jsx(Icon, { name: "menu", size: "large", "aria-hidden": true })
  }
) }));
MobileNavigationMenuTrigger.displayName = SheetTrigger.displayName;
const MobileNavigationMenuClose = React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(SheetClose, { asChild: true, children: /* @__PURE__ */ jsx(
  Button,
  {
    ref,
    size: "large",
    shape: "icon",
    "data-slot": "mobile-navigation-menu-close",
    "aria-label": "Close navigation menu",
    className: cn("ml-auto shrink-0", className),
    ...props,
    children: children ?? /* @__PURE__ */ jsx(Icon, { name: "x", size: "large", "aria-hidden": true })
  }
) }));
MobileNavigationMenuClose.displayName = SheetClose.displayName;
const MobileNavigationMenuOverlay = SheetOverlay;
const MobileNavigationMenuPanel = React.forwardRef(
  ({ side = tokens.layout.sidebarSide, className, children, ...props }, ref) => {
    const { fieldStyle } = usePdsConfig();
    return /* @__PURE__ */ jsx(
      SheetContent,
      {
        ref,
        "data-slot": "mobile-navigation-menu-panel",
        "data-pds-fieldstyle": fieldStyle,
        "data-side": side,
        side,
        className: cn("bg-sidebar text-sidebar-foreground p-0 [&>button]:hidden", className),
        style: { "--sheet-panel-width": "var(--sidebar-width-mobile)" },
        ...props,
        children
      }
    );
  }
);
MobileNavigationMenuPanel.displayName = SheetContent.displayName;
function MobileNavigationMenuHeader({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "mobile-navigation-menu-header",
      className: cn(
        "flex min-h-[var(--mobile-nav-header-height)] items-center gap-[var(--dim-s)] border-b [border-color:var(--pds-container-border-color)] px-[var(--dim-mmm)]",
        className
      ),
      ...props
    }
  );
}
MobileNavigationMenuHeader.displayName = "MobileNavigationMenuHeader";
const MobileNavigationMenuTitle = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SheetTitle,
  {
    ref,
    "data-slot": "mobile-navigation-menu-title",
    className: cn(
      "text-[length:var(--type-body1-size)] leading-[var(--type-body1-lh)] font-light text-foreground",
      className
    ),
    ...props
  }
));
MobileNavigationMenuTitle.displayName = SheetTitle.displayName;
const MobileNavigationMenuDescription = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SheetDescription,
  {
    ref,
    "data-slot": "mobile-navigation-menu-description",
    className: cn(
      "text-[length:var(--type-caption-size)] leading-[var(--type-caption-lh)] font-light text-muted-foreground",
      className
    ),
    ...props
  }
));
MobileNavigationMenuDescription.displayName = SheetDescription.displayName;
function MobileNavigationMenuContent({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "nav",
    {
      "data-slot": "mobile-navigation-menu-content",
      className: cn(
        "flex min-h-0 flex-1 flex-col gap-[var(--dim-sss)] overflow-y-auto pds-scrollbar px-[var(--dim-mmm)] py-[var(--dim-s)]",
        className
      ),
      ...props
    }
  );
}
MobileNavigationMenuContent.displayName = "MobileNavigationMenuContent";
const mobileNavigationMenuItemVariants = cva(
  "flex w-full min-w-0 items-center gap-[var(--dim-s)] rounded-md px-[var(--dim-mmm)] text-left outline-hidden transition-colors hover-elevate focus-visible:ring-2 focus-visible:ring-ring active:bg-[color-mix(in_srgb,currentColor_8%,transparent)] disabled:pointer-events-none disabled:opacity-50 data-[active=true]:bg-[color-mix(in_srgb,currentColor_10%,transparent)] data-[active=true]:font-medium data-[active=true]:shadow-[inset_2px_0_0_var(--color-primary)] min-h-[var(--dim-ll)] [font-size:var(--type-body2-size)] [line-height:var(--type-body2-lh)] font-light [&>svg]:size-5 [&>svg]:shrink-0 [&>span:last-child]:truncate"
);
function MobileNavigationMenuItem({
  asChild = false,
  isActive = false,
  className,
  ...props
}) {
  const Comp = asChild ? Slot : "button";
  return /* @__PURE__ */ jsx(
    Comp,
    {
      "data-slot": "mobile-navigation-menu-item",
      "data-active": isActive,
      className: cn(mobileNavigationMenuItemVariants(), className),
      ...props
    }
  );
}
MobileNavigationMenuItem.displayName = "MobileNavigationMenuItem";
const MobileNavigationMenuTree = React.forwardRef(({ className, children, title, icon, ...props }, ref) => /* @__PURE__ */ jsxs(
  Collapsible,
  {
    ref,
    "data-slot": "mobile-navigation-menu-tree",
    className: cn("flex flex-col", className),
    ...props,
    children: [
      /* @__PURE__ */ jsx(CollapsibleTrigger, { asChild: true, children: /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          "data-slot": "mobile-navigation-menu-tree-trigger",
          "aria-label": typeof title === "string" ? title : void 0,
          className: cn(
            mobileNavigationMenuItemVariants(),
            "[&[data-state=open]>svg:last-child]:rotate-180"
          ),
          children: [
            icon,
            /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: title }),
            /* @__PURE__ */ jsx(
              Icon,
              {
                name: "chevron-down",
                size: "small",
                className: "ml-auto shrink-0 text-muted-foreground transition-transform duration-200",
                "aria-hidden": true
              }
            )
          ]
        }
      ) }),
      /* @__PURE__ */ jsx(
        CollapsibleContent,
        {
          "data-slot": "mobile-navigation-menu-tree-content",
          className: "overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down",
          children: /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-[var(--dim-sss)] py-[var(--dim-sss)] pl-[calc(var(--dim-mmm)+var(--dim-s))]", children })
        }
      )
    ]
  }
));
MobileNavigationMenuTree.displayName = "MobileNavigationMenuTree";
function MobileNavigationMenuSeparator({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    Separator,
    {
      "data-slot": "mobile-navigation-menu-separator",
      className: cn("my-[var(--dim-sss)]", className),
      ...props
    }
  );
}
function MobileNavigationMenuFooter({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "mobile-navigation-menu-footer",
      className: cn(
        "flex flex-col gap-[var(--dim-s)] border-t [border-color:var(--pds-container-border-color)] px-[var(--dim-mmm)] py-[var(--dim-mm)]",
        className
      ),
      ...props
    }
  );
}
MobileNavigationMenuFooter.displayName = "MobileNavigationMenuFooter";
export {
  MobileNavigationMenu,
  MobileNavigationMenuClose,
  MobileNavigationMenuContent,
  MobileNavigationMenuDescription,
  MobileNavigationMenuFooter,
  MobileNavigationMenuHeader,
  MobileNavigationMenuItem,
  MobileNavigationMenuOverlay,
  MobileNavigationMenuPanel,
  MobileNavigationMenuSeparator,
  MobileNavigationMenuTitle,
  MobileNavigationMenuTree,
  MobileNavigationMenuTrigger
};
