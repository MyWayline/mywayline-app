<script lang="ts">
    import { cn } from '#lib/shared/utils/tw-merge.ts';
    import * as Menu from '../../index';

    let {
        class: className,
        children,
        tag = 'div',
        ...rest
    }: Menu.StyledMenuGroupHeading = $props();
</script>

<Menu.BaseGroupHeading {...rest} {tag}>
    {#snippet child({ props })}
        <svelte:element
            this={tag}
            {...props}
            class={cn('px-2.5 py-1.5 text-xs font-semibold tracking-wide text-muted-foreground', className, props.class as string)}
        >
            {@render children?.()}
        </svelte:element>
    {/snippet}
</Menu.BaseGroupHeading>
