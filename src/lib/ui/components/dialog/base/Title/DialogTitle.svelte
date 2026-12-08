<script lang="ts">
	import { getContext, type Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { mergeProps } from '../../../../utils/merge-props.ts';
	import { withRef } from '../../../../utils/ref-attachment.ts';

	let {
		children,
		child,
		tag = 'h2',
		ref = $bindable(),
		...rest
	}: {
		children?: Snippet<[]>;
		child?: Snippet<[{ props: Record<string, any> }]>;
		tag?: string;
		ref?: HTMLElement | null;
	} & HTMLAttributes<HTMLElement> = $props();

	const state = getContext<any>('DIALOG_ROOT');

	const mergedProps = $derived(
		mergeProps(
			rest,
			{
				id: state.titleId,
				'data-dialog-title': ''
			},
			withRef((el) => (ref = el))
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
