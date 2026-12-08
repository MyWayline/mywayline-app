<script lang="ts">
    import { getContext } from 'svelte';
    import { fade } from 'svelte/transition';
    import { mergeProps } from '../../../../utils/merge-props.ts';
    import { withPortal } from '../../../../utils/portal.ts';
    import { withRef } from '../../../../utils/ref-attachment.ts';
    import type { DialogOverlayProps } from '../../index.ts';

    let {
        ref = $bindable(),
        child,
        ...rest
    }: DialogOverlayProps = $props();

    const state = getContext<any>('DIALOG_ROOT');

    const mergedProps = $derived(
        mergeProps(
            rest,
            {
                type: 'button',
                onclick: () => state.toggleState(),
                'aria-hidden': 'true',
                tabindex: -1,
                style: {
                    position: 'fixed',
                    inset: 0,
                },
            },
            withRef((el) => (ref = el as HTMLButtonElement)),
            withPortal()
        )
    );
</script>

{#if state.isOpen}
    {#if child}
        {@render child({ props: mergedProps })}
    {:else}
        <button {...mergedProps} transition:fade={{ duration: 200 }}></button>
    {/if}
{/if}
