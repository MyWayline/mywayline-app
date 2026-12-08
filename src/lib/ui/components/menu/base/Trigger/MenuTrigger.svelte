<script lang="ts">
	import { getContext, type Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import * as FloatingMenu from '../../../floatingmenu/index.js';
	import type { MenuState } from '../../index.ts';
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

	const state = getContext<MenuState>('MENU_ROOT');

	const onclick = () => {
		if (disabled) return;
		state.toggle();
	};

	const mergedProps = $derived(
		mergeProps(
			rest,
			{
				id: state.triggerId,
				type: 'button',
				'aria-haspopup': 'menu',
				'aria-expanded': state.isOpen,
				'aria-controls': state.isOpen ? state.contentId : undefined,
				'aria-disabled': disabled,
				'data-disabled': disabled ? '' : undefined,
				'data-state': state.isOpen ? 'open' : 'closed',
				'data-menu-trigger': '',
				disabled,
				onclick
			},
			withRef((el) => (ref = el as HTMLButtonElement))
		)
	);
</script>

<FloatingMenu.Anchor>
	{#snippet anchor({ props })}
		{#if child}
			{@render child({ props: mergeProps(props, mergedProps) })}
		{:else}
			<button {...mergeProps(props, mergedProps)}>
				{@render children?.()}
			</button>
		{/if}
	{/snippet}
</FloatingMenu.Anchor>
