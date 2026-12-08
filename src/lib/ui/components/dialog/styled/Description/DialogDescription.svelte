<script lang="ts">
    import * as Dialog from '../../index.ts';
    import { cn } from '#lib/shared/utils/tw-merge.ts';

    let {
        children,
        class: className,
        ref = $bindable(),
        ...rest
    }: Dialog.StyledDialogDescriptionProps = $props();

    const contentClass = 'text-muted-foreground text-sm';
</script>

<Dialog.BaseDescription {...rest} bind:ref>
    {#snippet child({ props })}
        <p {...props} class={cn(contentClass, className, props.class as string)}>
            {@render children?.()}
        </p>
    {/snippet}
</Dialog.BaseDescription>
