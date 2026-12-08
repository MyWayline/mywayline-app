<script lang="ts">
	import { type Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { mergeProps } from '../../../../utils/merge-props.ts';
	import { withRef } from '../../../../utils/ref-attachment.ts';

	let {
		children,
		child,
		ref = $bindable(),
		...rest
	}: {
		children?: Snippet<[]>;
		child?: Snippet<[{ props: Record<string, any> }]>;
		ref?: HTMLDivElement;
	} & HTMLAttributes<HTMLDivElement> = $props();

	const mergedProps = $derived(
		mergeProps(
			rest,
			{
				role: 'group',
				'data-menu-group': ''
			},
			withRef((el) => (ref = el as HTMLDivElement))
		)
	);
</script>

{#if child}
	{@render child({ props: mergedProps })}
{:else}
	<div {...mergedProps}>
		{@render children?.()}
	</div>
{/if}
