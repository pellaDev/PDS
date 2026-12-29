import { createContext, useContext, type ComponentType, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BatteryFull,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Copy,
  GripVertical,
  Loader2,
  Menu,
  Minus,
  MoreHorizontal,
  PanelLeft,
  RotateCcw,
  Search,
  Signal,
  Wifi,
  X,
  type LucideProps,
} from 'lucide-react';

export const ICON_SIZES = {
  mini: 16,
  small: 20,
  large: 24,
} as const;

export type IconSizeName = keyof typeof ICON_SIZES;

export type PdsIconName =
  | 'arrow-left'
  | 'arrow-right'
  | 'battery-full'
  | 'check'
  | 'chevron-down'
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-up'
  | 'circle'
  | 'copy'
  | 'grip-vertical'
  | 'loader'
  | 'menu'
  | 'minus'
  | 'more-horizontal'
  | 'panel-left'
  | 'rotate-ccw'
  | 'search'
  | 'signal'
  | 'wifi'
  | 'x';

export type PdsIconComponent = ComponentType<LucideProps>;

export type PdsIconSet = Partial<Record<PdsIconName, PdsIconComponent>>;

const defaultIconSet: Record<PdsIconName, PdsIconComponent> = {
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'battery-full': BatteryFull,
  check: Check,
  'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'chevron-up': ChevronUp,
  circle: Circle,
  copy: Copy,
  'grip-vertical': GripVertical,
  loader: Loader2,
  menu: Menu,
  minus: Minus,
  'more-horizontal': MoreHorizontal,
  'panel-left': PanelLeft,
  'rotate-ccw': RotateCcw,
  search: Search,
  signal: Signal,
  wifi: Wifi,
  x: X,
};

const IconSetContext = createContext<PdsIconSet>(defaultIconSet);

export function IconSetProvider({ icons, children }: { icons: PdsIconSet; children: ReactNode }) {
  return (
    <IconSetContext.Provider value={{ ...defaultIconSet, ...icons }}>
      {children}
    </IconSetContext.Provider>
  );
}

export function Icon({
  name,
  size,
  ...props
}: Omit<LucideProps, 'size'> & { name: PdsIconName; size?: number | IconSizeName }) {
  const iconSet = useContext(IconSetContext);
  const IconComponent = iconSet[name] ?? defaultIconSet[name];
  const resolvedSize = typeof size === 'string' ? ICON_SIZES[size] : size;
  return (
    <IconComponent
      aria-hidden="true"
      {...props}
      {...(resolvedSize !== undefined ? { size: resolvedSize } : {})}
    />
  );
}

export { defaultIconSet, IconSetContext };
