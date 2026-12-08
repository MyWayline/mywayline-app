<script lang="ts">
	import { getContext, type Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { mergeProps } from '../../../../utils/merge-props.ts';
	import { withRef } from '../../../../utils/ref-attachment.ts';
	import { type MenuState } from '../../index.ts';

	let {
		disabled = false,
		ref,
		closeOnSelect = true,
		onSelect,
		children,
		child,
		...rest
	}: {
		disabled?: boolean;
		ref?: HTMLButtonElement;
		closeOnSelect?: boolean;
		onSelect?: () => void;
		children?: Snippet<[]>;
		child?: Snippet<[{ props: Record<string, any> }]>;
	} & HTMLButtonAttributes = $props();

	const state = getContext<MenuState>('MENU_ROOT');

	const mergedProps = $derived(
		mergeProps(
			rest,
			{
				type: 'button',
				'aria-disabled': disabled,
				'data-disabled': disabled ? '' : undefined,
				role: 'menuitem',
				'data-menu-item': '',
				tabindex: disabled ? undefined : -1,
				disabled,
				onclick: () => {
					if (disabled) return;
					onSelect?.();
					if (closeOnSelect) {
						state.close();
					}
				}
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
