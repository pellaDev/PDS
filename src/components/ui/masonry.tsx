import * as React from 'react';

import { cn } from '../../lib/utils';
import './masonry.css';

type MasonryProps = React.HTMLAttributes<HTMLDivElement> & {
  columns?: number;

  flow?: 'column' | 'row';
};

const Masonry = React.forwardRef<HTMLDivElement, MasonryProps>(
  ({ columns, flow = 'column', className, children, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="masonry"
      data-flow={flow}
      style={
        columns === undefined
          ? undefined
          : ({ '--pds-masonry-columns': columns } as React.CSSProperties)
      }
      className={cn('pds-masonry', className)}
      {...props}
    >
      {children}
    </div>
  ),
);
Masonry.displayName = 'Masonry';

type MasonryItemProps = React.HTMLAttributes<HTMLDivElement>;

const MasonryItem = React.forwardRef<HTMLDivElement, MasonryItemProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} data-slot="masonry-item" className={cn(className)} {...props}>
      {children}
    </div>
  ),
);
MasonryItem.displayName = 'MasonryItem';

export { Masonry, MasonryItem };
