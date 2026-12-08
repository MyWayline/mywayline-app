<script lang="ts">
    import * as Select from '../../index.ts';
    import BaseContent from '../../base/Content/SelectContent.svelte';
    import { cn } from '#lib/shared/utils/tw-merge.ts';

    let {
        children,
        class: className,
        ref = $bindable(),
        ...rest
    }: Select.StyledSelectContentProps = $props();

    const contentClass =
        'z-50 max-h-80 overflow-y-auto rounded-lg border border-border bg-bg-primary p-2 text-main-foreground shadow-lg outline-none';
</script>

<BaseContent {...rest} bind:ref>
    {#snippet child({ props })}
        <div {...props} class={cn(contentClass, className, props.class as string)}>
            {@render children?.()}
        </div>
    {/snippet}
</BaseContent>
