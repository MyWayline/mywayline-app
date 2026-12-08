<script lang="ts">
    import * as Popover from '../../index.ts';
    import BaseContent from '../../base/Content/PopoverContent.svelte';
    import { cn } from '#lib/shared/utils/tw-merge.ts';

    let {
        children,
        class: className,
        ref = $bindable(),
        ...rest
    }: Popover.StyledPopoverContentProps = $props();

    const contentClass =
        'z-50 rounded-lg border border-border bg-bg-primary p-3 text-main-foreground shadow-lg outline-none';
</script>

<BaseContent {...rest} bind:ref>
    {#snippet child({ props })}
        <div {...props} class={cn(contentClass, className, props.class as string)}>
            {@render children?.()}
        </div>
    {/snippet}
</BaseContent>
