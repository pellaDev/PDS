import * as React from 'react';
declare const dismissAxis: {
    readonly top: {
        readonly axis: "y";
        readonly sign: -1;
    };
    readonly bottom: {
        readonly axis: "y";
        readonly sign: 1;
    };
    readonly left: {
        readonly axis: "x";
        readonly sign: -1;
    };
    readonly right: {
        readonly axis: "x";
        readonly sign: 1;
    };
};
export interface SwipeDismissOptions {
    side: keyof typeof dismissAxis;
    onDismiss: () => void;
}
export declare function useSwipeDismiss({ side, onDismiss }: SwipeDismissOptions): (event: React.PointerEvent<HTMLElement>) => void;
export {};
