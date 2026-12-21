import * as React from 'react';

const AspectRatio = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<'div'> & { ratio?: number }
>(({ ratio = 1, style, ...props }, ref) => (
  <div
    style={{ position: 'relative', width: '100%', paddingBottom: `${100 / ratio}%` }}
    data-radix-aspect-ratio-wrapper=""
  >
    <div
      {...props}
      ref={ref}
      style={{ ...style, position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
    />
  </div>
));
AspectRatio.displayName = 'AspectRatio';

export { AspectRatio };
