import * as React from 'react';
import './draggable.css';
export type DraggableDirection = 'up' | 'down' | 'left' | 'right';
export interface DraggableDisplacement {
    x: number;
    y: number;
    direction: DraggableDirection;
}
declare const draggableVariants: (props?: import("class-variance-authority/types").ClassProp | undefined) => string;
export interface DraggableProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onDragStart' | 'onDragEnd'> {
    disabled?: boolean;
    asChild?: boolean;
    held?: boolean;
    onDragStart?: () => void;
    onDragEnd?: (displacement: DraggableDisplacement) => void;
}
declare function Draggable({ className, disabled, asChild, held, onDragStart, onDragEnd, children, ...props }: DraggableProps): React.JSX.Element;
declare namespace Draggable {
    var displayName: string;
}
export { Draggable, draggableVariants };
