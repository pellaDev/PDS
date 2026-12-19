"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";
import "./avatar.css";
const AvatarStackShapeContext = React.createContext(
  void 0
);
const avatarVariants = cva("pds-avatar relative flex shrink-0 overflow-hidden bg-surface-canvas", {
  variants: {
    size: {
      xs: "[--avatar-size:var(--dim-mmm)] [font-size:var(--type-caption-size)]",
      default: "[--avatar-size:var(--dim-lll)] [font-size:var(--type-body2-size)]"
    },
    shape: {
      circle: "rounded-full",
      roundedSquare: "rounded-[var(--radius-md)]"
    },
    interactive: {
      static: "",
      interactive: "cursor-pointer hover-elevate active-elevate-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-[var(--opacity-disabled)]"
    },
    state: {
      default: "",
      error: "[color:var(--color-destructive-foreground)]",
      loading: ""
    }
  },
  defaultVariants: { size: "default", shape: "circle", interactive: "static" }
});
const Avatar = React.forwardRef(({ className, size, shape, interactive, state, ...props }, ref) => {
  const stackShape = React.useContext(AvatarStackShapeContext);
  const resolvedShape = shape ?? stackShape;
  return /* @__PURE__ */ jsx(
    AvatarPrimitive.Root,
    {
      ref,
      "data-slot": "avatar",
      "data-size": size,
      "data-shape": resolvedShape,
      "data-interactive": interactive === "interactive" ? true : void 0,
      "data-state": state,
      ...interactive === "interactive" ? { role: "button", tabIndex: 0 } : {},
      className: cn(avatarVariants({ size, shape: resolvedShape, interactive, state, className })),
      ...props
    }
  );
});
Avatar.displayName = AvatarPrimitive.Root.displayName;
const AvatarImage = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AvatarPrimitive.Image,
  {
    ref,
    "data-slot": "avatar-image",
    className: cn("aspect-square h-full w-full [border-radius:inherit]", className),
    ...props
  }
));
AvatarImage.displayName = AvatarPrimitive.Image.displayName;
const AvatarFallback = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AvatarPrimitive.Fallback,
  {
    ref,
    className: cn(
      "flex h-full w-full items-center justify-center [border-radius:inherit]",
      className
    ),
    ...props
  }
));
AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName;
const AvatarStack = React.forwardRef(({ className, shape = "circle", count, children, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, "data-slot": "avatar-stack", className: cn("pds-avatar-stack", className), ...props, children: /* @__PURE__ */ jsxs(AvatarStackShapeContext.Provider, { value: shape, children: [
  children,
  count ? /* @__PURE__ */ jsx(Avatar, { shape, "aria-label": `+${count} more`, children: /* @__PURE__ */ jsx(AvatarFallback, { children: `+${count}` }) }) : null
] }) }));
AvatarStack.displayName = "AvatarStack";
export {
  Avatar,
  AvatarFallback,
  AvatarImage,
  AvatarStack
};
