<script lang="ts">
    import * as Dialog from '../../index.ts';
    import { cn } from '#lib/shared/utils/tw-merge.ts';

    let {
        children,
        class: className,
        ref = $bindable(),
        ...rest
    }: Dialog.StyledDialogContentProps = $props();

    const contentClass =
        'z-50 w-[calc(100%-2rem)] max-w-lg rounded-lg border border-border bg-bg-primary p-6 text-main-foreground shadow-lg outline-none';
</script>

<Dialog.BaseContent {...rest} bind:ref>
    {#snippet child({ props })}
        <div {...props} class={cn(contentClass, className, props.class as string)}>
            {@render children?.()}
        </div>
    {/snippet}
</Dialog.BaseContent>
