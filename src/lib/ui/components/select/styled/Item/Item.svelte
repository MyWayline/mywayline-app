<script lang="ts">
    import * as Select from '../../index.ts';
    import BaseItem from '../../base/Item/SelectItem.svelte';
    import { cn } from '#lib/shared/utils/tw-merge.ts';

    let { children, class: className, ...rest }: Select.StyledSelectItemProps = $props();

    const itemClass =
        'rounded-lg px-2 py-2 text-sm text-main-foreground outline-none transition-colors hover:bg-muted data-[selected=true]:bg-muted data-[disabled]:pointer-events-none data-[disabled]:opacity-50';
</script>

<BaseItem {...rest}>
    {#snippet child({ props })}
        <div {...props} class={cn(itemClass, className, props.class as string)}>
            {@render children?.()}
        </div>
    {/snippet}
</BaseItem>
