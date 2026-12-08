import type { Snippet } from 'svelte';
import type {
    FloatingContentBehaviorProps,
    FloatingMenuContentProps,
} from '../floatingmenu/index.ts';

export type PopoverState = {
    isOpen: boolean;
};

export interface PopoverContentProps
    extends Omit<FloatingMenuContentProps, 'content' | 'ref'>,
        FloatingContentBehaviorProps {
    children?: Snippet<[]>;
    child?: Snippet<[{ props: Record<string, unknown> }]>;
    ref?: HTMLDivElement;
}

export interface StyledPopoverContentProps extends Omit<PopoverContentProps, 'child'> {}

export { default as Root } from './base/PopoverBase.svelte';
export { default as Base } from './base/PopoverBase.svelte';
export { default as Content } from './styled/Content/Content.svelte';
export { default as BaseContent } from './base/Content/PopoverContent.svelte';
export { default as Trigger } from './base/Trigger/PopoverTrigger.svelte';
