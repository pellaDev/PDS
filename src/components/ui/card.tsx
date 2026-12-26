import * as React from 'react';

import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../../lib/utils';
import './card.css';

const cardVariants = cva(
  'pds-card rounded-lg border [background-color:var(--pds-card-bg)] text-card-foreground [border-color:var(--pds-container-border-color)] shadow',
  {
    variants: {
      variant: {
        plain: '',
        fadeHeader: '',
        mediaTop: '',
        mediaTopFadeHeader: '',
      },
    },
    defaultVariants: { variant: 'plain' },
  },
);

type CardProps = React.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof cardVariants> & {
    media?: 'strip' | 'fill';

    mediaFade?: 'off';
  };

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant, media, mediaFade, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card"
      data-variant={variant}
      data-media={media === 'fill' ? 'fill' : undefined}
      data-media-fade={mediaFade === 'off' ? 'off' : undefined}
      className={cn(cardVariants({ variant, className }))}
      {...props}
    />
  ),
);
Card.displayName = 'Card';

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-header"
      className={cn('flex flex-col space-y-1.5 p-6', className)}
      {...props}
    />
  ),
);
CardHeader.displayName = 'CardHeader';

const CardTitle = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-title"
      className={cn('font-semibold leading-none tracking-tight', className)}
      {...props}
    />
  ),
);
CardTitle.displayName = 'CardTitle';

const CardDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-description"
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  ),
);
CardDescription.displayName = 'CardDescription';

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} data-slot="card-content" className={cn('p-6 pt-0', className)} {...props} />
  ),
);
CardContent.displayName = 'CardContent';

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-footer"
      className={cn('flex items-center p-6 pt-0', className)}
      {...props}
    />
  ),
);
CardFooter.displayName = 'CardFooter';

type CardMediaProps = {
  image?: string;

  cover?: 'rectangular' | 'square';
  children?: React.ReactNode;
  className?: string;
};

function CardMedia({ image, cover = 'rectangular', children, className }: CardMediaProps) {
  const empty = !image;
  return (
    <div
      data-slot="card-media"
      data-cover={cover}
      data-empty={empty ? 'true' : undefined}
      className={cn('[border-radius:inherit]', className)}
      style={image ? { ['--pds-card-image' as string]: 'url(' + image + ')' } : undefined}
    >
      {children}
    </div>
  );
}
CardMedia.displayName = 'CardMedia';

type CardMediaOverlayProps = {
  corner: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  children?: React.ReactNode;
  className?: string;
};

function CardMediaOverlay({ corner, children, className }: CardMediaOverlayProps) {
  if (!children) return null;
  return (
    <div
      data-slot="card-media-overlay"
      data-corner={corner}
      className={cn('pds-card-media-overlay', className)}
    >
      {children}
    </div>
  );
}
CardMediaOverlay.displayName = 'CardMediaOverlay';

type CardMediaCaptionProps = React.HTMLAttributes<HTMLDivElement> & {
  title?: string;

  description?: string;
};

function CardMediaCaption({ title, description, className, ...props }: CardMediaCaptionProps) {
  if (!title && !description) return null;
  return (
    <div
      data-slot="card-media-caption"
      className={cn('pds-card-media-caption', className)}
      {...props}
    >
      {title ? (
        <div
          data-slot="card-media-caption-title"
          className="font-semibold leading-none tracking-tight"
        >
          {title}
        </div>
      ) : null}
      {description ? (
        <div data-slot="card-media-caption-description" className="text-sm text-muted-foreground">
          {description}
        </div>
      ) : null}
    </div>
  );
}
CardMediaCaption.displayName = 'CardMediaCaption';

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
  CardMedia,
  CardMediaOverlay,
  CardMediaCaption,
  cardVariants,
};
