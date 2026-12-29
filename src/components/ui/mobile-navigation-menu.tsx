'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Icon } from './icon';

import { Slot } from '../../lib/slot';
import { cn } from '../../lib/utils';
import { usePdsConfig } from '../../config';
import tokens from '../../generated/tokens';
import { Button, buttonVariants } from './button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible';
import { Separator } from './separator';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetOverlay,
  SheetTitle,
  SheetTrigger,
} from './sheet';

import './scrollbar.css';
import './mobile-navigation-menu.css';

const MobileNavigationMenu = Sheet;

const MobileNavigationMenuTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof SheetTrigger> &
    VariantProps<typeof buttonVariants> & { tooltip?: string; shape?: 'label' | 'icon' }
>(({ className, children, ...props }, ref) => (
  <SheetTrigger asChild>
    <Button
      ref={ref}
      size="large"
      shape="icon"
      data-slot="mobile-navigation-menu-trigger"
      aria-label="Open navigation menu"
      className={cn('shrink-0', className)}
      {...props}
    >
      {children ?? <Icon name="menu" size="large" aria-hidden />}
    </Button>
  </SheetTrigger>
));
MobileNavigationMenuTrigger.displayName = SheetTrigger.displayName;

const MobileNavigationMenuClose = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof SheetClose> &
    VariantProps<typeof buttonVariants> & { tooltip?: string; shape?: 'label' | 'icon' }
>(({ className, children, ...props }, ref) => (
  <SheetClose asChild>
    <Button
      ref={ref}
      size="large"
      shape="icon"
      data-slot="mobile-navigation-menu-close"
      aria-label="Close navigation menu"
      className={cn('ml-auto shrink-0', className)}
      {...props}
    >
      {children ?? <Icon name="x" size="large" aria-hidden />}
    </Button>
  </SheetClose>
));
MobileNavigationMenuClose.displayName = SheetClose.displayName;

const MobileNavigationMenuOverlay = SheetOverlay;

interface MobileNavigationMenuPanelProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof SheetContent>,
    'side' | 'size' | 'inset' | 'coverage'
  > {
  side?: 'left' | 'right' | null;
}

const MobileNavigationMenuPanel = React.forwardRef<
  React.ElementRef<typeof SheetContent>,
  MobileNavigationMenuPanelProps
>(
  (
    { side = tokens.layout.sidebarSide as 'left' | 'right', className, children, ...props },
    ref,
  ) => {
    const { fieldStyle } = usePdsConfig();

    return (
      <SheetContent
        ref={ref}
        data-slot="mobile-navigation-menu-panel"
        data-pds-fieldstyle={fieldStyle}
        data-side={side}
        side={side}
        className={cn('bg-sidebar text-sidebar-foreground p-0 [&>button]:hidden', className)}
        style={{ '--sheet-panel-width': 'var(--sidebar-width-mobile)' } as React.CSSProperties}
        {...props}
      >
        {children}
      </SheetContent>
    );
  },
);
MobileNavigationMenuPanel.displayName = SheetContent.displayName;

function MobileNavigationMenuHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="mobile-navigation-menu-header"
      className={cn(
        'flex min-h-[var(--mobile-nav-header-height)] items-center gap-[var(--dim-s)] border-b [border-color:var(--pds-container-border-color)] px-[var(--dim-mmm)]',
        className,
      )}
      {...props}
    />
  );
}
MobileNavigationMenuHeader.displayName = 'MobileNavigationMenuHeader';

const MobileNavigationMenuTitle = React.forwardRef<
  React.ElementRef<typeof SheetTitle>,
  React.ComponentPropsWithoutRef<typeof SheetTitle>
>(({ className, ...props }, ref) => (
  <SheetTitle
    ref={ref}
    data-slot="mobile-navigation-menu-title"
    className={cn(
      'text-[length:var(--type-body1-size)] leading-[var(--type-body1-lh)] font-light text-foreground',
      className,
    )}
    {...props}
  />
));
MobileNavigationMenuTitle.displayName = SheetTitle.displayName;

const MobileNavigationMenuDescription = React.forwardRef<
  React.ElementRef<typeof SheetDescription>,
  React.ComponentPropsWithoutRef<typeof SheetDescription>
>(({ className, ...props }, ref) => (
  <SheetDescription
    ref={ref}
    data-slot="mobile-navigation-menu-description"
    className={cn(
      'text-[length:var(--type-caption-size)] leading-[var(--type-caption-lh)] font-light text-muted-foreground',
      className,
    )}
    {...props}
  />
));
MobileNavigationMenuDescription.displayName = SheetDescription.displayName;

function MobileNavigationMenuContent({ className, ...props }: React.ComponentProps<'nav'>) {
  return (
    <nav
      data-slot="mobile-navigation-menu-content"
      className={cn(
        'flex min-h-0 flex-1 flex-col gap-[var(--dim-sss)] overflow-y-auto pds-scrollbar px-[var(--dim-mmm)] py-[var(--dim-s)]',
        className,
      )}
      {...props}
    />
  );
}
MobileNavigationMenuContent.displayName = 'MobileNavigationMenuContent';

const mobileNavigationMenuItemVariants = cva(
  'flex w-full min-w-0 items-center gap-[var(--dim-s)] rounded-md px-[var(--dim-mmm)] text-left outline-hidden transition-colors hover-elevate focus-visible:ring-2 focus-visible:ring-ring active:bg-[color-mix(in_srgb,currentColor_8%,transparent)] disabled:pointer-events-none disabled:opacity-50 data-[active=true]:bg-[color-mix(in_srgb,currentColor_10%,transparent)] data-[active=true]:font-medium data-[active=true]:shadow-[inset_2px_0_0_var(--color-primary)] min-h-[var(--dim-ll)] [font-size:var(--type-body2-size)] [line-height:var(--type-body2-lh)] font-light [&>svg]:size-5 [&>svg]:shrink-0 [&>span:last-child]:truncate',
);

function MobileNavigationMenuItem({
  asChild = false,
  isActive = false,
  className,
  ...props
}: React.ComponentProps<'button'> & {
  asChild?: boolean;
  isActive?: boolean;
}) {
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      data-slot="mobile-navigation-menu-item"
      data-active={isActive}
      className={cn(mobileNavigationMenuItemVariants(), className)}
      {...props}
    />
  );
}
MobileNavigationMenuItem.displayName = 'MobileNavigationMenuItem';

interface MobileNavigationMenuTreeProps
  extends Omit<React.ComponentPropsWithoutRef<typeof Collapsible>, 'title'> {
  title: React.ReactNode;

  icon?: React.ReactNode;
}

const MobileNavigationMenuTree = React.forwardRef<
  React.ElementRef<typeof Collapsible>,
  MobileNavigationMenuTreeProps
>(({ className, children, title, icon, ...props }, ref) => (
  <Collapsible
    ref={ref}
    data-slot="mobile-navigation-menu-tree"
    className={cn('flex flex-col', className)}
    {...props}
  >
    <CollapsibleTrigger asChild>
      <button
        type="button"
        data-slot="mobile-navigation-menu-tree-trigger"
        aria-label={typeof title === 'string' ? title : undefined}
        className={cn(
          mobileNavigationMenuItemVariants(),

          '[&[data-state=open]>svg:last-child]:rotate-180',
        )}
      >
        {icon}
        <span className="min-w-0 flex-1 truncate">{title}</span>
        <Icon
          name="chevron-down"
          size="small"
          className="ml-auto shrink-0 text-muted-foreground transition-transform duration-200"
          aria-hidden
        />
      </button>
    </CollapsibleTrigger>
    <CollapsibleContent
      data-slot="mobile-navigation-menu-tree-content"
      className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
    >
      {}
      <div className="flex flex-col gap-[var(--dim-sss)] py-[var(--dim-sss)] pl-[calc(var(--dim-mmm)+var(--dim-s))]">
        {children}
      </div>
    </CollapsibleContent>
  </Collapsible>
));
MobileNavigationMenuTree.displayName = 'MobileNavigationMenuTree';

function MobileNavigationMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="mobile-navigation-menu-separator"
      className={cn('my-[var(--dim-sss)]', className)}
      {...props}
    />
  );
}

function MobileNavigationMenuFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="mobile-navigation-menu-footer"
      className={cn(
        'flex flex-col gap-[var(--dim-s)] border-t [border-color:var(--pds-container-border-color)] px-[var(--dim-mmm)] py-[var(--dim-mm)]',
        className,
      )}
      {...props}
    />
  );
}
MobileNavigationMenuFooter.displayName = 'MobileNavigationMenuFooter';

export {
  MobileNavigationMenu,
  MobileNavigationMenuTrigger,
  MobileNavigationMenuClose,
  MobileNavigationMenuOverlay,
  MobileNavigationMenuPanel,
  MobileNavigationMenuHeader,
  MobileNavigationMenuTitle,
  MobileNavigationMenuDescription,
  MobileNavigationMenuContent,
  MobileNavigationMenuItem,
  MobileNavigationMenuTree,
  MobileNavigationMenuSeparator,
  MobileNavigationMenuFooter,
};
