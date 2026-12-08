import type { Snippet } from 'svelte';
import type { HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements';
import type {
    FloatingContentBehaviorProps,
    FloatingMenuContentProps,
} from '../floatingmenu/index.ts';

export type MenuState = {
    isOpen: boolean;
    triggerId: string;
    contentId: string;
    open: () => void;
    close: () => void;
    toggle: () => void;
};

export type MenuSubState = {
    isOpen: boolean;
    delayDuration: number;
    triggerNode: HTMLElement | null;
    contentNode: HTMLElement | null;
    open: () => void;
    close: () => void;
    cancelClose: () => void;
};

export type MenuRadioGroupState = {
    value: string;
    toggleItem: (newValue: string) => void;
};

export type MenuGroupState = {
    headingId: string | null;
    setHeadingId: (id: string | null) => void;
};

export type MenuTriggerProps = {
    children?: Snippet<[]>;
    child?: Snippet<[{ props: Record<string, unknown> }]>;
    disabled?: boolean;
    ref?: HTMLButtonElement;
} & HTMLButtonAttributes;

export interface MenuContentProps
    extends
        Omit<FloatingMenuContentProps, 'content' | 'ref'>,
        FloatingContentBehaviorProps {
    children?: Snippet<[]>;
    child?: Snippet<[{ props: Record<string, unknown> }]>;
    ref?: HTMLDivElement;
    loop?: boolean;
}

export interface StyledMenuContent extends Omit<MenuContentProps, 'child'> {}

export type MenuItemProps = {
    disabled?: boolean;
    ref?: HTMLButtonElement;
    closeOnSelect?: boolean;
    onSelect?: () => void;
    children?: Snippet<[]>;
    child?: Snippet<[{ props: Record<string, unknown> }]>;
} & HTMLButtonAttributes;

export interface StyledMenuItem extends Omit<MenuItemProps, 'child'> {}

export type MenuCheckboxItemProps = {
    checked?: boolean;
    indeterminate?: boolean;
    disabled?: boolean;
    closeOnSelect?: boolean;
    onSelect?: () => void;
    onCheckedChange?: (checked: boolean) => void;
    child?: Snippet<
        [
            {
                props: Record<string, unknown>;
                checked: boolean;
                indeterminate: boolean;
            },
        ]
    >;
    children?: Snippet<[]>;
    ref?: HTMLButtonElement;
} & HTMLButtonAttributes;

export interface StyledMenuCheckboxItem extends Omit<MenuCheckboxItemProps, 'child'> {}

export type MenuRadioGroupItemProps = {
    value: string;
    disabled?: boolean;
    closeOnSelect?: boolean;
    onSelect?: () => void;
    child?: Snippet<[{ props: Record<string, unknown>; checked: boolean }]>;
    children?: Snippet<[]>;
    ref?: HTMLButtonElement;
} & HTMLButtonAttributes;

export interface StyledMenuRadioGroupItem extends Omit<
    MenuRadioGroupItemProps,
    'child'
> {}

export type MenuGroupHeadingProps = {
    children?: Snippet<[]>;
    child?: Snippet<[{ props: Record<string, unknown> }]>;
    id?: string;
    tag?: string;
    ref?: HTMLElement;
} & HTMLAttributes<HTMLElement>;

export interface StyledMenuGroupHeading extends Omit<MenuGroupHeadingProps, 'child'> {}

export type MenuSubTriggerProps = {
    children?: Snippet<[]>;
    child?: Snippet<[{ props: Record<string, unknown> }]>;
    disabled?: boolean;
    ref?: HTMLButtonElement;
} & HTMLButtonAttributes;

export interface MenuSubContentProps extends Omit<
    FloatingMenuContentProps,
    'content' | 'ref'
> {
    children?: Snippet<[]>;
    child?: Snippet<[{ props: Record<string, unknown> }]>;
    ref?: HTMLDivElement;
}

export interface StyledMenuSubContent extends Omit<MenuSubContentProps, 'child'> {}

export { default as Base } from './base/Menu.svelte';
export { default as Root } from './base/Menu.svelte';
export { default as BaseTrigger } from './base/Trigger/MenuTrigger.svelte';
export { default as BaseContent } from './base/Content/MenuContent.svelte';
export { default as BaseItem } from './base/Item/MenuItem.svelte';
export { default as BaseCheckboxItem } from './base/CheckboxItem/MenuCheckboxItem.svelte';
export { default as BaseRadioGroup } from './base/RadioGroup/RadioGroup.svelte';
export { default as BaseRadioGroupItem } from './base/RadioGroupItem/RadioGroupitem.svelte';
export { default as BaseGroup } from './base/Group/MenuGroup.svelte';
export { default as BaseGroupHeading } from './base/GroupHeading/MenuGroupHeading.svelte';
export { default as BaseSub } from './base/Sub/MenuSub.svelte';
export { default as BaseSubTrigger } from './base/SubTrigger/MenuSubTrigger.svelte';
export { default as BaseSubContent } from './base/SubContent/MenuSubContent.svelte';
export { default as Content } from './styled/Content/Content.svelte';
export { default as Item } from './styled/Item/Item.svelte';
export { default as CheckboxItem } from './styled/CheckboxItem/CheckboxItem.svelte';
export { default as RadioGroup } from './base/RadioGroup/RadioGroup.svelte';
export { default as RadioGroupItem } from './styled/RadioGroupItem/RadioGroupItem.svelte';
export { default as Group } from './base/Group/MenuGroup.svelte';
export { default as GroupHeading } from './styled/GroupHeading/GroupHeading.svelte';
export { default as Sub } from './base/Sub/MenuSub.svelte';
export { default as SubContent } from './styled/SubContent/SubContent.svelte';
