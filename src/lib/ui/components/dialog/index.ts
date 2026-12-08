import type { Snippet } from 'svelte';
import type { HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements';
import type { FloatingContentBehaviorProps } from '../floatingmenu/index.ts';

export type DialogState = {
    isOpen: boolean;
    toggleState: () => void;
    contentId: string;
    titleId: string;
    descriptionId: string;
};

export interface DialogContentProps
    extends HTMLAttributes<HTMLDivElement>, FloatingContentBehaviorProps {
    children?: Snippet<[]>;
    child?: Snippet<[{ props: Record<string, any> }]>;
    ref?: HTMLDivElement;
    overlayRef?: HTMLButtonElement;
}

export interface StyledDialogContentProps extends Omit<DialogContentProps, 'child'> {}

export interface DialogOverlayProps extends HTMLButtonAttributes {
    child?: Snippet<[{ props: Record<string, any> }]>;
    ref?: HTMLButtonElement;
}

export interface StyledDialogOverlayProps extends Omit<DialogOverlayProps, 'child'> {}

export interface DialogDescriptionProps extends HTMLAttributes<HTMLElement> {
    children?: Snippet<[]>;
    child?: Snippet<[{ props: Record<string, any> }]>;
    tag?: string;
    ref?: HTMLElement | null;
}

export interface StyledDialogDescriptionProps extends Omit<
    DialogDescriptionProps,
    'child'
> {}

export interface DialogTitleProps extends HTMLAttributes<HTMLElement> {
    children?: Snippet<[]>;
    child?: Snippet<[{ props: Record<string, any> }]>;
    tag?: string;
    ref?: HTMLElement | null;
}

export interface StyledDialogTitleProps extends Omit<DialogTitleProps, 'child'> {}

export { default as Root } from './base/DialogBase.svelte';
export { default as Base } from './base/DialogBase.svelte';
export { default as Trigger } from './base/Trigger/DialogTrigger.svelte';
export { default as Content } from './styled/Content/DialogContent.svelte';
export { default as BaseContent } from './base/Content/DialogContent.svelte';
export { default as BaseTitle } from './base/Title/DialogTitle.svelte';
export { default as BaseDescription } from './base/Description/DialogDescription.svelte';
export { default as Description } from './styled/Description/DialogDescription.svelte';
export { default as Overlay } from './styled/Overlay/DialogOverlay.svelte';
export { default as BaseOverlay } from './base/Overlay/DialogOverlay.svelte';
export { default as Title } from './styled/Title/DialogTitle.svelte';
