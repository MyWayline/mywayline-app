<script lang="ts">
    import * as Dialog from '../../index.ts';
    import { cn } from '#lib/shared/utils/tw-merge.ts';

    let {
        children,
        class: className,
        ref = $bindable(),
        ...rest
    }: Dialog.StyledDialogDescriptionProps = $props();

    const contentClass = 'text-lg font-medium';
</script>

<Dialog.BaseTitle {...rest} bind:ref>
    {#snippet child({ props })}
        <h1 {...props} class={cn(contentClass, className, props.class as string)}>
            {@render children?.()}
        </h1>
    {/snippet}
</Dialog.BaseTitle>
