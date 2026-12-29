import * as React from 'react';
import './draggable.css';
export type DraggableDirection = 'up' | 'down' | 'left' | 'right';
export interface DraggableMoveInfo {
    x: number;
    y: number;
}
export interface DraggableDropInfo extends DraggableMoveInfo {
    direction: DraggableDirection;
    dropped: boolean;
    zone?: string;
}
export interface DraggableZoneInfo {
    zone: string;
}
export interface DraggableDropInInfo {
    item: string;
    x: number;
    y: number;
    direction: DraggableDirection;
}
declare const dropzoneVariants: (props?: import("class-variance-authority/types").ClassProp | undefined) => string;
export interface DropzoneProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onDrop'> {
    id: string;
    onDropIn?: (info: DraggableDropInInfo) => void;
}
declare function Dropzone({ className, onDropIn, children, ...props }: DropzoneProps): React.JSX.Element;
declare namespace Dropzone {
    var displayName: string;
}
export interface DraggableProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onDragStart' | 'onDragEnd' | 'onDragOver' | 'onDragLeave'> {
    asChild?: boolean;
    dragFromInteractive?: boolean;
    held?: boolean;
    disabled?: boolean;
    onDragStart?: (info: DraggableMoveInfo) => void;
    onDragOver?: (info: DraggableZoneInfo) => void;
    onDragLeave?: (info: DraggableZoneInfo) => void;
    onDragEnd?: (info: DraggableDropInfo) => void;
}
declare const draggableVariants: (props?: import("class-variance-authority/types").ClassProp | undefined) => string;
declare function Draggable({ asChild, held, disabled, dragFromInteractive, onDragStart, onDragOver, onDragLeave, onDragEnd, className, children, ...props }: DraggableProps): React.JSX.Element;
declare namespace Draggable {
    var displayName: string;
}
export { Draggable, Dropzone, draggableVariants, dropzoneVariants };
