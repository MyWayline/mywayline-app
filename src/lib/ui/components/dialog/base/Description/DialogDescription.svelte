<script lang="ts">
    import { getContext } from 'svelte';
    import { mergeProps } from '../../../../utils/merge-props.ts';
    import { withRef } from '../../../../utils/ref-attachment.ts';
    import type { DialogDescriptionProps } from '../../index.ts';

    let {
        children,
        child,
        tag = 'p',
        ref = $bindable(),
        ...rest
    }: DialogDescriptionProps = $props();

    const state = getContext<any>('DIALOG_ROOT');

    const mergedProps = $derived(
        mergeProps(
            rest,
            {
                id: state.descriptionId,
                'data-dialog-description': '',
            },
            withRef((el) => (ref = el))
        )
    );
</script>

{#if child}
    {@render child({ props: mergedProps })}
{:else}
    <svelte:element this={tag} {...mergedProps}>
        {@render children?.()}
    </svelte:element>
{/if}
