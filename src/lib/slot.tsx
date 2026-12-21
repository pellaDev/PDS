import * as React from 'react';

const SLOTTABLE_IDENTIFIER = Symbol('pds.slottable');

function isSlottable(child: React.ReactNode): boolean {
  return (
    React.isValidElement(child) &&
    typeof child.type === 'function' &&
    '__radixId' in child.type &&
    (child.type as any).__radixId === SLOTTABLE_IDENTIFIER
  );
}

function mergeProps(
  slotProps: Record<string, any>,
  childProps: Record<string, any>,
): Record<string, any> {
  const overrideProps: Record<string, any> = { ...childProps };
  for (const propName in childProps) {
    const slotPropValue = slotProps[propName];
    const childPropValue = childProps[propName];
    const isHandler = /^on[A-Z]/.test(propName);
    if (isHandler) {
      if (slotPropValue && childPropValue) {
        overrideProps[propName] = (...args: any[]) => {
          const result = childPropValue(...args);
          slotPropValue(...args);
          return result;
        };
      } else if (slotPropValue) {
        overrideProps[propName] = slotPropValue;
      }
    } else if (propName === 'style') {
      overrideProps[propName] = { ...slotPropValue, ...childPropValue };
    } else if (propName === 'className') {
      overrideProps[propName] = [slotPropValue, childPropValue].filter(Boolean).join(' ');
    }
  }
  return { ...slotProps, ...overrideProps };
}

function getElementRef(element: React.ReactElement): any {
  return (element.props as any).ref || (element as any).ref;
}

function composeRefs(...refs: any[]): any {
  return (node: any) => {
    refs.forEach((ref) => {
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    });
  };
}

const SlotClone = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement> & { children?: React.ReactNode }
>((props, forwardedRef) => {
  const { children, ...slotProps } = props;
  if (React.isValidElement(children)) {
    const childrenRef = getElementRef(children);
    const merged = mergeProps(slotProps, children.props as Record<string, any>);
    if (children.type !== React.Fragment) {
      merged.ref = forwardedRef ? composeRefs(forwardedRef, childrenRef) : childrenRef;
    }
    return React.cloneElement(children, merged as any);
  }
  return React.Children.count(children) > 1 ? React.Children.only(null) : null;
});
SlotClone.displayName = 'SlotClone';

export const Slot = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement> & { asChild?: boolean; children?: React.ReactNode }
>((props, forwardedRef) => {
  const { children, asChild, ...slotProps } = props;
  const childrenArray = React.Children.toArray(children);
  const slottable = childrenArray.find(isSlottable) as React.ReactElement | undefined;
  if (slottable) {
    const newElement = (slottable.props as any).children;
    const newChildren = childrenArray.map((child) => {
      if (child === slottable) {
        if (React.Children.count(newElement) > 1) return React.Children.only(null);
        return React.isValidElement(newElement) ? (newElement.props as any).children : null;
      }
      return child;
    });
    return (
      <SlotClone
        {...slotProps}
        ref={forwardedRef}
        children={
          React.isValidElement(newElement)
            ? React.cloneElement(newElement, undefined, newChildren as any)
            : null
        }
      />
    );
  }
  return <SlotClone {...slotProps} ref={forwardedRef} children={children} />;
});
Slot.displayName = 'Slot';

export function Slottable({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}
Slottable.displayName = 'Slottable';
(Slottable as any).__radixId = SLOTTABLE_IDENTIFIER;
