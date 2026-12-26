'use client';

import * as React from 'react';

import type { ImperativePanelHandle } from 'react-resizable-panels';

import { cn } from '../../lib/utils';
import { useIsMobile } from '../../hooks/use-mobile';
import { ResizablePanel } from './resizable';

type TemplateSidebarProps = React.HTMLAttributes<HTMLDivElement> & {
  order?: number;

  defaultSize?: number;

  minSize?: number;
  children?: React.ReactNode;
};

const TemplateSidebarLeft = React.forwardRef<ImperativePanelHandle, TemplateSidebarProps>(
  ({ defaultSize = 30, minSize = 20, order, className, children, ...props }, ref) => {
    if (useIsMobile()) {
      return (
        <div
          data-slot="template-offcanvas"
          className={cn('contents', className)}
          style={order !== undefined ? { order } : undefined}
        >
          {children}
        </div>
      );
    }

    const panelClass = className ? { className } : {};
    return (
      <ResizablePanel
        defaultSize={defaultSize}
        minSize={minSize}
        {...panelClass}
        {...props}
        ref={ref}
      >
        {children}
      </ResizablePanel>
    );
  },
);
TemplateSidebarLeft.displayName = 'TemplateSidebarLeft';

const TemplateSidebarRight = React.forwardRef<ImperativePanelHandle, TemplateSidebarProps>(
  ({ defaultSize = 30, minSize = 20, order, className, children, ...props }, ref) => {
    if (useIsMobile()) {
      return (
        <div
          data-slot="template-offcanvas"
          className={cn('contents', className)}
          style={order !== undefined ? { order } : undefined}
        >
          {children}
        </div>
      );
    }
    const panelClass = className ? { className } : {};
    return (
      <ResizablePanel
        defaultSize={defaultSize}
        minSize={minSize}
        {...panelClass}
        {...props}
        ref={ref}
      >
        {children}
      </ResizablePanel>
    );
  },
);
TemplateSidebarRight.displayName = 'TemplateSidebarRight';

export { TemplateSidebarLeft, TemplateSidebarRight };
