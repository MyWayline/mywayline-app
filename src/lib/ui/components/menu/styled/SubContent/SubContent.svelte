<script lang="ts">
    import { cn } from '#lib/shared/utils/tw-merge.ts';
    import * as Menu from '../../index';

    let { class: className, children, ...rest }: Menu.StyledMenuSubContent = $props();
</script>

<Menu.BaseSubContent {...rest}>
    {#snippet child({ props })}
        <div
            {...props}
            class={cn(
                'z-50 min-w-40 overflow-y-auto rounded-xl border border-border bg-bg-primary p-1.5 text-main-foreground shadow-xl outline-none',
                className,
                props.class as string
            )}
        >
            {@render children?.()}
        </div>
    {/snippet}
</Menu.BaseSubContent>
