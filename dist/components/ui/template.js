"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import * as React from "react";
import { cn } from "../../lib/utils";
import { useIsMobile } from "../../hooks/use-mobile";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "./resizable";
import { TemplateSidebarLeft, TemplateSidebarRight } from "./template-sidebar";
import "./template.css";
import "./scrollbar.css";
const Template = React.forwardRef(
  ({
    className,
    header,
    headerOrder = 1,
    headerHidden = false,
    subHeader,
    subHeaderOrder = 2,
    subHeaderHidden = false,
    footer,
    footerOrder = 8,
    footerHidden = false,
    children,
    ...props
  }, ref) => {
    const isMobile = useIsMobile();
    const frameRef = React.useRef(null);
    const setRef = (node) => {
      frameRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    };
    React.useEffect(() => {
      const frame = frameRef.current;
      if (!frame) return;
      const slots = {
        "template-header": header,
        "template-subheader": subHeader,
        "template-footer": footer
      };
      for (const [slot, content] of Object.entries(slots)) {
        const drawn = frame.querySelectorAll(`:scope > [data-slot="${slot}"]`).length;
        if (drawn > (content ? 1 : 0))
          console.warn(
            `[pds-template] ${slot} row appears both as prop and as child: props render before children, in header \u2192 subHeader order \u2014 keep one of the two (see 2026-11-17-template-prop-child-order).`
          );
      }
    }, [header, subHeader, footer]);
    return /* @__PURE__ */ jsxs(
      "div",
      {
        ref: setRef,
        "data-slot": "template",
        className: cn("flex h-full min-h-0 flex-col", className),
        ...props,
        children: [
          header && !(isMobile && headerHidden) ? /* @__PURE__ */ jsx(TemplateHeader, { style: isMobile ? { order: headerOrder } : void 0, children: header }) : null,
          subHeader && !(isMobile && subHeaderHidden) ? /* @__PURE__ */ jsx(TemplateSubHeader, { style: isMobile ? { order: subHeaderOrder } : void 0, children: subHeader }) : null,
          children,
          footer && !(isMobile && footerHidden) ? /* @__PURE__ */ jsx(TemplateFooter, { style: isMobile ? { order: footerOrder } : void 0, children: footer }) : null
        ]
      }
    );
  }
);
Template.displayName = "Template";
const TemplateHeader = React.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      "data-slot": "template-header",
      "data-pds-surface": "alternative",
      className: cn(className),
      ...props
    }
  )
);
TemplateHeader.displayName = "TemplateHeader";
const TemplateFooter = React.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      "data-slot": "template-footer",
      "data-pds-surface": "alternative",
      className: cn(className),
      ...props
    }
  )
);
TemplateFooter.displayName = "TemplateFooter";
const TemplateSubHeader = React.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, "data-slot": "template-subheader", className: cn(className), ...props })
);
TemplateSubHeader.displayName = "TemplateSubHeader";
const TemplateBody = React.forwardRef(
  ({
    sidebar,
    sidebarOrder = 5,
    sidebarHidden = false,
    contentOrder = 4,
    rightSidebar,
    rightSidebarOrder = 6,
    rightSidebarHidden = false,
    defaultSidebarSize = 30,
    minSidebarSize = 20,
    defaultRightSidebarSize = 30,
    minRightSidebarSize = 20,
    children,
    className
  }, ref) => {
    const hasLeft = sidebar != null;
    const hasRight = rightSidebar != null;
    const canvasSize = 100 - (hasLeft ? defaultSidebarSize : 0) - (hasRight ? defaultRightSidebarSize : 0);
    const isMobile = useIsMobile();
    if (isMobile) {
      const mobilePieces = [
        {
          order: contentOrder,
          node: /* @__PURE__ */ jsx("div", { "data-slot": "template-content", className: "min-h-0 flex-1", children })
        },
        ...hasLeft && !sidebarHidden ? [{ order: sidebarOrder, node: /* @__PURE__ */ jsx(TemplateSidebarLeft, { children: sidebar }) }] : [],
        ...hasRight && !rightSidebarHidden ? [
          {
            order: rightSidebarOrder,
            node: /* @__PURE__ */ jsx(TemplateSidebarRight, { children: rightSidebar })
          }
        ] : []
      ];
      return /* @__PURE__ */ jsx(
        "div",
        {
          ref,
          "data-slot": "template-body",
          "data-mobile": "true",
          className: cn("flex min-h-0 flex-1 flex-col", className),
          children: mobilePieces.sort((a, b) => a.order - b.order).map((piece, index) => /* @__PURE__ */ jsx(React.Fragment, { children: piece.node }, index))
        }
      );
    }
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref,
        "data-slot": "template-body",
        className: cn("flex min-h-0 flex-1 flex-col", className),
        children: /* @__PURE__ */ jsxs(
          ResizablePanelGroup,
          {
            direction: "horizontal",
            className: "min-h-0 flex-1 w-full",
            children: [
              hasLeft && /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx(TemplateSidebarLeft, { defaultSize: defaultSidebarSize, minSize: minSidebarSize, children: sidebar }),
                /* @__PURE__ */ jsx(ResizableHandle, {})
              ] }),
              /* @__PURE__ */ jsx(ResizablePanel, { defaultSize: canvasSize, minSize: 40, children }),
              hasRight && /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx(ResizableHandle, {}),
                /* @__PURE__ */ jsx(
                  TemplateSidebarRight,
                  {
                    defaultSize: defaultRightSidebarSize,
                    minSize: minRightSidebarSize,
                    children: rightSidebar
                  }
                )
              ] })
            ]
          },
          `${hasLeft}|${hasRight}`
        )
      }
    );
  }
);
TemplateBody.displayName = "TemplateBody";
const TemplateCanvas = React.forwardRef(
  ({
    className,
    layout = "center",
    topBar,
    topBarOrder = 3,
    topBarHidden = false,
    bottomBar,
    bottomBarOrder = 7,
    bottomBarHidden = false,
    children,
    ...props
  }, ref) => {
    const isMobile = useIsMobile();
    return /* @__PURE__ */ jsxs(
      "div",
      {
        ref,
        "data-slot": "template-canvas",
        "data-pds-surface": "alternative",
        "data-pds-region": true,
        className: cn("h-full min-h-0 w-full flex flex-col", className),
        ...props,
        children: [
          topBar && !(isMobile && topBarHidden) ? /* @__PURE__ */ jsx(
            "div",
            {
              "data-slot": "template-bar",
              "data-bar": "top",
              style: isMobile ? { order: topBarOrder } : void 0,
              children: topBar
            }
          ) : null,
          /* @__PURE__ */ jsx(
            "div",
            {
              "data-slot": "template-canvas-content",
              "data-layout": layout,
              className: "pds-scrollbar",
              style: isMobile ? { order: 4 } : void 0,
              children
            }
          ),
          bottomBar && !(isMobile && bottomBarHidden) ? /* @__PURE__ */ jsx(
            "div",
            {
              "data-slot": "template-bar",
              "data-bar": "bottom",
              style: isMobile ? { order: bottomBarOrder } : void 0,
              children: bottomBar
            }
          ) : null
        ]
      }
    );
  }
);
TemplateCanvas.displayName = "TemplateCanvas";
export {
  Template,
  TemplateBody,
  TemplateCanvas,
  TemplateFooter,
  TemplateHeader,
  TemplateSubHeader
};
