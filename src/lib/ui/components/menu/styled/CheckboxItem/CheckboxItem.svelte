<script lang="ts">
    import { cn } from '#lib/shared/utils/tw-merge.ts';
    import * as Menu from '../../index';

    let { class: className, children, ...rest }: Menu.StyledMenuCheckboxItem = $props();
</script>

<Menu.BaseCheckboxItem {...rest}>
    {#snippet child({ props })}
        <button
            {...props}
            class={cn(
                'flex w-full cursor-default items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-main-foreground outline-none transition-colors hover:bg-muted focus:bg-muted aria-checked:bg-muted disabled:pointer-events-none disabled:opacity-50',
                className,
                props.class as string
            )}
        >
            {@render children?.()}
        </button>
    {/snippet}
</Menu.BaseCheckboxItem>
