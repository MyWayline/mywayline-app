<script lang="ts">
	import { getContext, type Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { mergeProps } from '../../../../utils/merge-props.ts';
	import { withRef } from '../../../../utils/ref-attachment.ts';

	let {
		children,
		child,
		disabled = false,
		ref = $bindable(),
		...rest
	}: {
		children?: Snippet<[]>;
		child?: Snippet<[{ props: Record<string, any> }]>;
		disabled?: boolean;
		ref?: HTMLButtonElement;
	} & HTMLButtonAttributes = $props();

	const state = getContext<any>('DIALOG_ROOT');

	const mergedProps = $derived(
		mergeProps(
			rest,
			{
				class: 'touch-target-safe ' + (rest.class ?? ''),
				id: state.triggerId,
				type: 'button',
				disabled,
				onclick: () => {
					if (!disabled) state.toggleState();
				},
				'aria-haspopup': 'dialog',
				'aria-expanded': state.isOpen,
				'aria-disabled': disabled,
				'aria-controls': state.contentId,
				'data-disabled': disabled ? '' : undefined,
				'data-state': state.isOpen ? 'open' : 'closed'
			},
			withRef((el) => (ref = el as HTMLButtonElement))
		)
	);
</script>

{#if child}
	{@render child({ props: mergedProps })}
{:else}
	<button {...mergedProps}>
		{@render children?.()}
	</button>
{/if}
