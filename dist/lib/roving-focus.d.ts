import * as React from 'react';
export type RovingOrientation = 'horizontal' | 'vertical';
export type RovingDirection = 'ltr' | 'rtl';
export interface RovingFocusOptions {
    orientation?: RovingOrientation;
    loop?: boolean;
    dir?: RovingDirection;
}
export interface RovingContainerProps {
    tabIndex: number;
    onFocus: (event: React.FocusEvent<HTMLElement>) => void;
    onMouseDown: () => void;
    onBlur: () => void;
}
export interface RovingItemProps {
    tabIndex: number;
    onMouseDown: (event: React.MouseEvent<HTMLElement>) => void;
    onFocus: () => void;
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
}
export declare function RovingFocusProvider(props: {
    options?: RovingFocusOptions;
    children?: React.ReactNode;
}): React.ReactElement;
export declare function useRovingFocusContainer(): RovingContainerProps;
export declare function useRovingFocusItem(value: string, options?: {
    focusable?: boolean;
    active?: boolean;
}): {
    ref: (node: HTMLElement | null) => void;
    rovingProps: RovingItemProps;
};
export declare function composeEventHandlers<E>(originalHandler?: (event: E) => void, handler?: (event: E) => void): (event: E) => void;
