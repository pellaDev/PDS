import * as React from 'react';
declare const openAxis: {
    readonly left: {
        readonly axis: "x";
        readonly sign: 1;
    };
    readonly right: {
        readonly axis: "x";
        readonly sign: -1;
    };
};
export interface EdgeSwipeOpenOptions {
    side: keyof typeof openAxis;
    onOpen: () => void;
}
export declare function useEdgeSwipeOpen({ side, onOpen }: EdgeSwipeOpenOptions): (event: React.PointerEvent<HTMLElement>) => void;
export {};
