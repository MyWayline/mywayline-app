<script lang="ts">
    import * as Dialog from '../../index.ts';
    import { fade } from 'svelte/transition';
    import BaseOverlay from '../../base/Overlay/DialogOverlay.svelte';
    import { cn } from '#lib/shared/utils/tw-merge.ts';

    let {
        class: className,
        ref = $bindable(),
        ...rest
    }: Dialog.StyledDialogOverlayProps = $props();

    const overlayClass = 'z-50 cursor-default bg-black/40 backdrop-blur-[1px]';
</script>

<BaseOverlay {...rest} bind:ref>
    {#snippet child({ props })}
        <button
            {...props}
            class={cn(overlayClass, className, props.class as string)}
            transition:fade={{ duration: 200 }}
        ></button>
    {/snippet}
</BaseOverlay>
