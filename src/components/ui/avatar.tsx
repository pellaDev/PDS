'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn, tokenPx } from '../../lib/utils';
import './avatar.css';

const AvatarStackShapeContext = React.createContext<'circle' | 'roundedSquare' | undefined>(
  undefined,
);

const AvatarStackInteractiveContext = React.createContext<'static' | 'interactive' | undefined>(
  undefined,
);

type AvatarImageLoadingStatus = 'idle' | 'loading' | 'loaded' | 'error';

interface AvatarImageContextValue {
  imageLoadingStatus: AvatarImageLoadingStatus;
  setImageLoadingStatus: (status: AvatarImageLoadingStatus) => void;
}
const AvatarImageContext = React.createContext<AvatarImageContextValue | null>(null);

const loadedImageSrcs = new Set<string>();

function useImageLoadingStatus(
  src: string | undefined,
  options: {
    loadingStatus: AvatarImageLoadingStatus;
    setLoadingStatus: (status: AvatarImageLoadingStatus) => void;
    referrerPolicy?: React.ImgHTMLAttributes<HTMLImageElement>['referrerPolicy'];
    crossOrigin?: React.ImgHTMLAttributes<HTMLImageElement>['crossOrigin'];
  },
): AvatarImageLoadingStatus {
  const { loadingStatus, setLoadingStatus, referrerPolicy, crossOrigin } = options;
  React.useLayoutEffect(() => {
    if (!src) {
      setLoadingStatus('error');
      return;
    }

    if (loadedImageSrcs.has(src)) {
      setLoadingStatus('loaded');
      return;
    }
    const image = new window.Image();
    const handleLoad = (event: Event) => {
      const status = getImageLoadingStatus(event.currentTarget as HTMLImageElement);

      if (status === 'loaded') loadedImageSrcs.add(src);
      setLoadingStatus(status);
    };
    const handleError = () => setLoadingStatus('error');
    image.addEventListener('load', handleLoad);
    image.addEventListener('error', handleError);
    if (referrerPolicy) {
      image.referrerPolicy = referrerPolicy;
    }
    image.crossOrigin = crossOrigin ?? null;
    image.src = src;
    setLoadingStatus(getImageLoadingStatus(image));
    return () => {
      image.removeEventListener('load', handleLoad);
      image.removeEventListener('error', handleError);
      setLoadingStatus('idle');
    };
  }, [src, crossOrigin, referrerPolicy, setLoadingStatus]);
  return loadingStatus;
}

function getImageLoadingStatus(image: HTMLImageElement): AvatarImageLoadingStatus {
  return image.complete ? (image.naturalWidth > 0 ? 'loaded' : 'error') : 'loading';
}

const avatarVariants = cva('pds-avatar relative flex shrink-0 overflow-hidden bg-surface-canvas', {
  variants: {
    size: {
      xs: '[--avatar-size:var(--dim-mmm)] [font-size:var(--type-caption-size)]',

      sm: '[--avatar-size:var(--dim-llll)] [font-size:var(--type-caption-size)]',

      default: '[--avatar-size:var(--dim-lll)] [font-size:var(--type-body2-size)]',
    },
    shape: {
      circle: 'rounded-full',

      roundedSquare: 'rounded-[var(--radius-md)]',
    },
    interactive: {
      static: '',

      interactive:
        'cursor-pointer hover-elevate active-elevate-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-[var(--opacity-disabled)]',
    },
    state: {
      default: '',

      error: '[color:var(--color-destructive-foreground)]',

      loading: '',
    },

    blurred: { true: '', false: '' },

    selected: { true: '', false: '' },
  },
  defaultVariants: {
    size: 'default',
    shape: 'circle',
    interactive: 'static',
    blurred: false,
    selected: false,
  },
});

const Avatar = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<'span'> & VariantProps<typeof avatarVariants>
>(({ className, size, shape, interactive, state, blurred, selected, ...props }, ref) => {
  const stackShape = React.useContext(AvatarStackShapeContext);
  const stackInteractive = React.useContext(AvatarStackInteractiveContext);
  const resolvedShape = shape ?? stackShape;
  const resolvedInteractive = interactive ?? stackInteractive;

  const [imageLoadingStatus, setImageLoadingStatus] =
    React.useState<AvatarImageLoadingStatus>('idle');
  return (
    <AvatarImageContext.Provider value={{ imageLoadingStatus, setImageLoadingStatus }}>
      <span
        ref={ref}
        data-slot="avatar"
        data-size={size}
        data-shape={resolvedShape}
        data-interactive={resolvedInteractive === 'interactive' ? true : undefined}
        data-state={state}
        data-blurred={blurred === true ? true : undefined}
        data-selected={selected === true ? true : undefined}
        {...(resolvedInteractive === 'interactive' ? { role: 'button', tabIndex: 0 } : {})}
        className={cn(
          avatarVariants({
            size,
            shape: resolvedShape,
            interactive: resolvedInteractive,
            state,
            blurred,
            selected,
            className,
          }),
        )}
        {...props}
      />
    </AvatarImageContext.Provider>
  );
});
Avatar.displayName = 'Avatar';

const AvatarImage = React.forwardRef<
  HTMLImageElement,
  React.ComponentPropsWithoutRef<'img'> & {
    src: string;
    onLoadingStatusChange?: (status: AvatarImageLoadingStatus) => void;
  }
>(({ className, src, onLoadingStatusChange, ...props }, ref) => {
  const context = React.useContext(AvatarImageContext);
  const imageLoadingStatus = useImageLoadingStatus(src, {
    referrerPolicy: props.referrerPolicy,
    crossOrigin: props.crossOrigin,
    loadingStatus: context?.imageLoadingStatus ?? 'idle',
    setLoadingStatus: context?.setImageLoadingStatus ?? (() => {}),
  });

  const loadingStatusRef = React.useRef(imageLoadingStatus);
  React.useLayoutEffect(() => {
    const previousLoadingStatus = loadingStatusRef.current;
    loadingStatusRef.current = imageLoadingStatus;
    if (imageLoadingStatus !== previousLoadingStatus) {
      onLoadingStatusChange?.(imageLoadingStatus);
    }
  }, [imageLoadingStatus, onLoadingStatusChange]);

  return (
    <img
      ref={ref}
      data-slot="avatar-image"
      className={cn('aspect-square h-full w-full [border-radius:inherit]', className)}
      decoding="async"
      {...props}
      src={src}
    />
  );
});
AvatarImage.displayName = 'AvatarImage';

const AvatarFallback = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<'span'> & {
    delayMs?: number;
  }
>(({ className, delayMs, ...props }, ref) => {
  const context = React.useContext(AvatarImageContext);
  const [canRender, setCanRender] = React.useState(delayMs === undefined);
  React.useEffect(() => {
    if (delayMs !== undefined) {
      const timerId = window.setTimeout(() => setCanRender(true), delayMs);
      return () => window.clearTimeout(timerId);
    }
  }, [delayMs]);

  const imageLoadingStatus = context?.imageLoadingStatus ?? 'idle';
  return canRender && imageLoadingStatus !== 'loaded' && imageLoadingStatus !== 'loading' ? (
    <span
      ref={ref}
      className={cn(
        'flex h-full w-full items-center justify-center [border-radius:inherit]',
        className,
      )}
      {...props}
    />
  ) : null;
});
AvatarFallback.displayName = 'AvatarFallback';

const AvatarIcon = React.forwardRef<HTMLSpanElement, React.ComponentPropsWithoutRef<'span'>>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="avatar-icon"
      className={cn(
        'flex h-full w-full items-center justify-center [border-radius:inherit]',
        className,
      )}
      {...props}
    />
  ),
);
AvatarIcon.displayName = 'AvatarIcon';

const AvatarStack = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    shape?: 'circle' | 'roundedSquare';

    count?: number;

    interactive?: 'static' | 'interactive';
  }
>(({ className, shape = 'circle', count, interactive, children, ...props }, ref) => {
  const members = React.Children.toArray(children);
  const innerRef = React.useRef<HTMLDivElement | null>(null);
  const setRef = (node: HTMLDivElement | null) => {
    innerRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };
  const [visible, setVisible] = React.useState<number | null>(null);
  React.useEffect(() => {
    const node = innerRef.current;
    if (!node || members.length === 0) return;
    const measure = () => {
      const overlap = tokenPx(node, '--pds-avatar-group-overlap');
      const first = node.querySelector<HTMLElement>(':scope > *');
      const size = first?.getBoundingClientRect().width ?? 0;
      if (size <= 0) return;
      const step = size - overlap;
      if (step <= 0) return;
      const width = node.getBoundingClientRect().width;
      const allFit = size + (members.length - 1) * step <= width;
      const fits = allFit ? members.length : Math.max(1, Math.floor((width - size) / step));
      setVisible((prev) => (prev === fits ? prev : fits));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [members.length]);
  const shown = visible === null ? members : members.slice(0, visible);
  const overflow = members.length - shown.length + (count ?? 0);
  return (
    <div
      ref={setRef}
      data-slot="avatar-stack"
      className={cn('pds-avatar-stack', className)}
      {...props}
    >
      <AvatarStackShapeContext.Provider value={shape}>
        <AvatarStackInteractiveContext.Provider value={interactive}>
          {shown}
          {overflow > 0 ? (
            <Avatar shape={shape} aria-label={`+${overflow} more`}>
              <AvatarFallback>{`+${overflow}`}</AvatarFallback>
            </Avatar>
          ) : null}
        </AvatarStackInteractiveContext.Provider>
      </AvatarStackShapeContext.Provider>
    </div>
  );
});
AvatarStack.displayName = 'AvatarStack';

export { Avatar, AvatarImage, AvatarFallback, AvatarIcon, AvatarStack };
