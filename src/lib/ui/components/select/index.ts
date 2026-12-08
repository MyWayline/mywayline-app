import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type {
    FloatingContentBehaviorProps,
    FloatingMenuContentProps,
} from '../floatingmenu/index.ts';

export type SelectState = {
    toggleItem: (value: string) => void;
    value: string[];
    isOpen: boolean;
    disabled: boolean;
};

export type SingleSelectProps = {
    type?: 'SINGLE';
    value?: string;
    allowDeselect?: boolean;
};

export type MultipleSelectProps = {
    type: 'MULTIPLE';
    value?: string[];
    allowDeselect?: boolean;
};

export type BaseProps = {
    isOpen?: boolean;
    ref?: HTMLInputElement;
    disabled?: boolean;
    required?: boolean;
    name?: string;
    children?: Snippet<[]>;
} & HTMLAttributes<HTMLDivElement>;

export interface SelectContentProps
    extends Omit<FloatingMenuContentProps, 'content' | 'ref'>,
        FloatingContentBehaviorProps {
    children?: Snippet<[]>;
    child?: Snippet<[{ props: Record<string, unknown> }]>;
    ref?: HTMLDivElement;
}

export interface StyledSelectContentProps extends Omit<SelectContentProps, 'child'> {}

export interface SelectItemProps extends HTMLAttributes<HTMLDivElement> {
    children?: Snippet<[]>;
    child?: Snippet<
        [{ props: Record<string, unknown>; selected: boolean }]
    >;
    disabled?: boolean;
    value?: string;
    closeOnSelect?: boolean;
    onSelect?: () => void;
    index?: number;
    ref?: HTMLDivElement;
}

export interface StyledSelectItemProps extends Omit<SelectItemProps, 'child'> {}

export { default as Root } from './base/SelectBase.svelte';
export { default as Base } from './base/SelectBase.svelte';
export { default as Item } from './styled/Item/Item.svelte';
export { default as BaseItem } from './base/Item/SelectItem.svelte';
export { default as Trigger } from './base/Trigger/SelectTrigger.svelte';
export { default as Content } from './styled/Content/Content.svelte';
export { default as BaseContent } from './base/Content/SelectContent.svelte';
