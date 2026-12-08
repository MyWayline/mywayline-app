<script lang="ts">
	import { type Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { mergeProps } from '../../../../utils/merge-props.ts';
	import { withRef } from '../../../../utils/ref-attachment.ts';

	let {
		children,
		child,
		id,
		tag = 'div',
		ref = $bindable(),
		...rest
	}: {
		children?: Snippet<[]>;
		child?: Snippet<[{ props: Record<string, any> }]>;
		id?: string;
		tag?: string;
		ref?: HTMLElement;
	} & HTMLAttributes<HTMLElement> = $props();

	const mergedProps = $derived(
		mergeProps(
			rest,
			{
				role: 'presentation',
				'data-menu-group-heading': ''
			},
			withRef((el) => (ref = el as HTMLElement))
		)
	);
</script>

{#if child}
	{@render child({ props: mergedProps })}
{:else}
	<svelte:element this={tag} {...mergedProps}>
		{@render children?.()}
	</svelte:element>
{/if}
