'use client';

import * as React from 'react';

import { cn } from '../../lib/utils';
import { useIsMobile } from '../../hooks/use-mobile';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from './resizable';
import { TemplateSidebarLeft, TemplateSidebarRight } from './template-sidebar';
import './template.css';
import './scrollbar.css';

type TemplateProps = React.HTMLAttributes<HTMLDivElement> & {
  header?: React.ReactNode;
  headerOrder?: number;
  headerHidden?: boolean;
  subHeader?: React.ReactNode;
  subHeaderOrder?: number;
  subHeaderHidden?: boolean;
  footer?: React.ReactNode;
  footerOrder?: number;
  footerHidden?: boolean;
  children: React.ReactNode;
};

const Template = React.forwardRef<HTMLDivElement, TemplateProps>(
  (
    {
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
    },
    ref,
  ) => {
    const isMobile = useIsMobile();

    const frameRef = React.useRef<HTMLDivElement | null>(null);
    const setRef = (node: HTMLDivElement | null) => {
      frameRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    };
    React.useEffect(() => {
      const frame = frameRef.current;
      if (!frame) return;
      const slots: Record<string, React.ReactNode> = {
        'template-header': header,
        'template-subheader': subHeader,
        'template-footer': footer,
      };
      for (const [slot, content] of Object.entries(slots)) {
        const drawn = frame.querySelectorAll(`:scope > [data-slot="${slot}"]`).length;
        if (drawn > (content ? 1 : 0))
          console.warn(
            `[pds-template] ${slot} row appears both as prop and as child: props render before children, in header → subHeader order — keep one of the two (see 2026-11-17-template-prop-child-order).`,
          );
      }
    }, [header, subHeader, footer]);
    return (
      <div
        ref={setRef}
        data-slot="template"
        className={cn('flex h-full min-h-0 flex-col', className)}
        {...props}
      >
        {header && !(isMobile && headerHidden) ? (
          <TemplateHeader style={isMobile ? { order: headerOrder } : undefined}>
            {header}
          </TemplateHeader>
        ) : null}
        {subHeader && !(isMobile && subHeaderHidden) ? (
          <TemplateSubHeader style={isMobile ? { order: subHeaderOrder } : undefined}>
            {subHeader}
          </TemplateSubHeader>
        ) : null}
        {children}
        {footer && !(isMobile && footerHidden) ? (
          <TemplateFooter style={isMobile ? { order: footerOrder } : undefined}>
            {footer}
          </TemplateFooter>
        ) : null}
      </div>
    );
  },
);
Template.displayName = 'Template';

const TemplateHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="template-header"
      data-pds-surface="alternative"
      className={cn(className)}
      {...props}
    />
  ),
);
TemplateHeader.displayName = 'TemplateHeader';

const TemplateFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="template-footer"
      data-pds-surface="alternative"
      className={cn(className)}
      {...props}
    />
  ),
);
TemplateFooter.displayName = 'TemplateFooter';

const TemplateSubHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} data-slot="template-subheader" className={cn(className)} {...props} />
  ),
);
TemplateSubHeader.displayName = 'TemplateSubHeader';

type TemplateBodyProps = {
  sidebar?: React.ReactNode;

  sidebarOrder?: number;

  sidebarHidden?: boolean;

  contentOrder?: number;

  rightSidebar?: React.ReactNode;

  rightSidebarOrder?: number;

  rightSidebarHidden?: boolean;
  defaultSidebarSize?: number;
  minSidebarSize?: number;
  defaultRightSidebarSize?: number;
  minRightSidebarSize?: number;
  children: React.ReactNode;
  className?: string;
};

const TemplateBody = React.forwardRef<HTMLDivElement, TemplateBodyProps>(
  (
    {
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
      className,
    },
    ref,
  ) => {
    const hasLeft = sidebar != null;
    const hasRight = rightSidebar != null;
    const canvasSize =
      100 - (hasLeft ? defaultSidebarSize : 0) - (hasRight ? defaultRightSidebarSize : 0);

    const isMobile = useIsMobile();

    if (isMobile) {
      const mobilePieces: Array<{ order: number; node: React.ReactNode }> = [
        {
          order: contentOrder,
          node: (
            <div data-slot="template-content" className="min-h-0 flex-1">
              {children}
            </div>
          ),
        },
        ...(hasLeft && !sidebarHidden
          ? [{ order: sidebarOrder, node: <TemplateSidebarLeft>{sidebar}</TemplateSidebarLeft> }]
          : []),
        ...(hasRight && !rightSidebarHidden
          ? [
              {
                order: rightSidebarOrder,
                node: <TemplateSidebarRight>{rightSidebar}</TemplateSidebarRight>,
              },
            ]
          : []),
      ];
      return (
        <div
          ref={ref}
          data-slot="template-body"
          data-mobile="true"
          className={cn('flex min-h-0 flex-1 flex-col', className)}
        >
          {mobilePieces
            .sort((a, b) => a.order - b.order)
            .map((piece, index) => (
              <React.Fragment key={index}>{piece.node}</React.Fragment>
            ))}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        data-slot="template-body"
        className={cn('flex min-h-0 flex-1 flex-col', className)}
      >
        {}
        <ResizablePanelGroup
          key={`${hasLeft}|${hasRight}`}
          direction="horizontal"
          className="min-h-0 flex-1 w-full"
        >
          {hasLeft && (
            <>
              <TemplateSidebarLeft defaultSize={defaultSidebarSize} minSize={minSidebarSize}>
                {sidebar}
              </TemplateSidebarLeft>
              <ResizableHandle />
            </>
          )}
          <ResizablePanel defaultSize={canvasSize} minSize={40}>
            {children}
          </ResizablePanel>
          {hasRight && (
            <>
              <ResizableHandle />
              <TemplateSidebarRight
                defaultSize={defaultRightSidebarSize}
                minSize={minRightSidebarSize}
              >
                {rightSidebar}
              </TemplateSidebarRight>
            </>
          )}
        </ResizablePanelGroup>
      </div>
    );
  },
);
TemplateBody.displayName = 'TemplateBody';

type TemplateCanvasLayout = 'center' | 'full' | 'grid' | 'columns';

type TemplateCanvasProps = React.HTMLAttributes<HTMLDivElement> & {
  layout?: TemplateCanvasLayout;

  topBar?: React.ReactNode;
  topBarOrder?: number;
  topBarHidden?: boolean;
  bottomBar?: React.ReactNode;
  bottomBarOrder?: number;
  bottomBarHidden?: boolean;
};

const TemplateCanvas = React.forwardRef<HTMLDivElement, TemplateCanvasProps>(
  (
    {
      className,
      layout = 'center',
      topBar,
      topBarOrder = 3,
      topBarHidden = false,
      bottomBar,
      bottomBarOrder = 7,
      bottomBarHidden = false,
      children,
      ...props
    },
    ref,
  ) => {
    const isMobile = useIsMobile();
    return (
      <div
        ref={ref}
        data-slot="template-canvas"
        data-pds-surface="alternative"
        data-pds-region
        className={cn('h-full min-h-0 w-full flex flex-col', className)}
        {...props}
      >
        {topBar && !(isMobile && topBarHidden) ? (
          <div
            data-slot="template-bar"
            data-bar="top"
            style={isMobile ? { order: topBarOrder } : undefined}
          >
            {topBar}
          </div>
        ) : null}

        {}
        <div
          data-slot="template-canvas-content"
          data-layout={layout}
          className="pds-scrollbar"
          style={isMobile ? { order: 4 } : undefined}
        >
          {children}
        </div>

        {bottomBar && !(isMobile && bottomBarHidden) ? (
          <div
            data-slot="template-bar"
            data-bar="bottom"
            style={isMobile ? { order: bottomBarOrder } : undefined}
          >
            {bottomBar}
          </div>
        ) : null}
      </div>
    );
  },
);
TemplateCanvas.displayName = 'TemplateCanvas';

export {
  Template,
  TemplateHeader,
  TemplateSubHeader,
  TemplateFooter,
  TemplateBody,
  TemplateCanvas,
};
