import * as React from 'react';

import { cn } from '../../lib/utils';
import './separator.css';

const Separator = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<'div'> & {
    fade?: boolean;
    orientation?: 'horizontal' | 'vertical';
    decorative?: boolean;
  }
>(({ className, orientation = 'horizontal', decorative = true, fade, ...props }, ref) => (
  <div
    ref={ref}
    data-orientation={orientation}
    {...(decorative
      ? { role: 'none' }
      : {
          'aria-orientation': orientation === 'vertical' ? orientation : undefined,
          role: 'separator',
        })}
    className={cn(
      'shrink-0',
      orientation === 'horizontal' ? 'h-[1px] w-full' : 'h-full w-[1px]',
      fade === undefined
        ? 'pds-separator--auto'
        : fade
          ? orientation === 'horizontal'
            ? '[background-image:linear-gradient(to_right,transparent_0%,var(--color-separator)_12%,var(--color-separator)_88%,transparent_100%)]'
            : '[background-image:linear-gradient(to_bottom,transparent_0%,var(--color-separator)_12%,var(--color-separator)_88%,transparent_100%)]'
          : 'bg-separator',
      className,
    )}
    {...props}
  />
));
Separator.displayName = 'Separator';

export { Separator };
