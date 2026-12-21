import * as React from 'react';
import './accordion.css';
interface AccordionRootProps extends React.ComponentPropsWithoutRef<'div'> {
    openDirection?: 'down' | 'up';
    orientation?: 'horizontal' | 'vertical';
    disabled?: boolean;
    dir?: 'ltr' | 'rtl';
}
interface AccordionSingleProps extends AccordionRootProps {
    type?: 'single';
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    collapsible?: boolean;
}
interface AccordionMultipleProps extends AccordionRootProps {
    type: 'multiple';
    value?: string[];
    defaultValue?: string[];
    onValueChange?: (value: string[]) => void;
}
type AccordionProps = AccordionSingleProps | AccordionMultipleProps;
interface AccordionItemProps extends React.ComponentPropsWithoutRef<'div'> {
    value: string;
    disabled?: boolean;
}
interface AccordionTriggerProps extends React.ComponentPropsWithoutRef<'button'> {
}
interface AccordionContentProps extends React.ComponentPropsWithoutRef<'div'> {
    forceMount?: true;
}
declare const Accordion: React.ForwardRefExoticComponent<AccordionProps & React.RefAttributes<HTMLDivElement>>;
declare const AccordionItem: React.ForwardRefExoticComponent<AccordionItemProps & React.RefAttributes<HTMLDivElement>>;
declare const AccordionTrigger: React.ForwardRefExoticComponent<AccordionTriggerProps & React.RefAttributes<HTMLButtonElement>>;
declare const AccordionContent: React.ForwardRefExoticComponent<AccordionContentProps & React.RefAttributes<HTMLDivElement>>;
export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
