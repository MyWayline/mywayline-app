<script lang="ts">
	import { getContext, type Snippet } from 'svelte';
	import { type MenuState, type MenuRadioGroupState } from '../../index.ts';
	import { mergeProps } from '../../../../utils/merge-props.ts';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { withRef } from '../../../../utils/ref-attachment.ts';

	let {
		value = '',
		disabled = false,
		closeOnSelect = true,
		onSelect,
		children,
		child,
		ref = $bindable(),
		...rest
	}: {
		value: string;
		disabled?: boolean;
		closeOnSelect?: boolean;
		onSelect?: () => void;
		child?: Snippet<[{ props: Record<string, any>; checked: boolean }]>;
		children?: Snippet<[]>;
		ref?: HTMLButtonElement;
	} & HTMLButtonAttributes = $props();

	const state = getContext<MenuRadioGroupState>('MENU_RADIOGROUP');
	const menuState = getContext<MenuState>('MENU_ROOT');
	const checked = $derived(state.value === value);

	const mergedProps = $derived(
		mergeProps(
			rest,
			{
				type: 'button',
				role: 'radio',
				'data-value': value,
				'aria-checked': checked,
				'data-state': checked ? 'checked' : 'unchecked',
				'aria-disabled': disabled,
				'data-disabled': disabled ? '' : undefined,
				'data-menu-radiogroup-item': '',
				tabindex: disabled ? undefined : -1,
				disabled: disabled,
				onclick: () => {
					if (disabled) return;
					state.toggleItem(value);
					onSelect?.();
					if (closeOnSelect) {
						menuState.close();
					}
				}
			},
			withRef((el) => (ref = el as HTMLButtonElement))
		)
	);
</script>

{#if child}
	{@render child({ props: mergedProps, checked })}
{:else}
	<button {...mergedProps}>
		{@render children?.()}
	</button>
{/if}

<style>
	.native-input {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border-width: 0;
	}
</style>
