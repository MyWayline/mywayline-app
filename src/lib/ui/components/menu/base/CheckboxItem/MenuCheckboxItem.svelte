<script lang="ts">
	import { getContext, type Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { type MenuState } from '../../index.ts';
	import { mergeProps } from '../../../../utils/merge-props.ts';
	import { withRef } from '../../../../utils/ref-attachment.ts';

	let {
		checked = $bindable(false),
		indeterminate = $bindable(false),
		disabled = false,
		closeOnSelect = true,
		onSelect,
		onCheckedChange,
		children,
		child,
		ref = $bindable(),
		...rest
	}: {
		checked?: boolean;
		indeterminate?: boolean;
		disabled?: boolean;
		closeOnSelect?: boolean;
		onSelect?: () => void;
		onCheckedChange?: (checked: boolean) => void;
		child?: Snippet<
			[
				{
					props: Record<string, any>;
					checked: boolean;
					indeterminate: boolean;
				}
			]
		>;
		children?: Snippet<[]>;
		ref?: HTMLButtonElement;
	} & HTMLButtonAttributes = $props();

	const menuState = getContext<MenuState>('MENU_ROOT');

	const ariaChecked = $derived(indeterminate ? 'mixed' : checked ? 'true' : 'false');
	const dataState = $derived(indeterminate ? 'indeterminate' : checked ? 'checked' : 'unchecked');

	const toggleChecked = () => {
		if (disabled) return;

		if (indeterminate) {
			indeterminate = false;
			checked = true;
		} else {
			checked = !checked;
		}

		onCheckedChange?.(checked);
		onSelect?.();
		if (closeOnSelect) {
			menuState.close();
		}
	};

	const mergedProps = $derived(
		mergeProps(
			rest,
			{
				type: 'button',
				role: 'menuitemcheckbox',
				tabindex: disabled ? undefined : -1,
				'aria-checked': ariaChecked,
				'aria-disabled': disabled,
				'data-disabled': disabled ? '' : undefined,
				'data-state': dataState,
				'data-menu-checkbox-item': '',
				disabled: disabled,
				onclick: toggleChecked,
				onkeydown: (event: KeyboardEvent) => {
					if (event.key === ' ' || event.key === 'Enter') {
						event.preventDefault();
						toggleChecked();
					}
				}
			},
			withRef((el) => (ref = el as HTMLButtonElement))
		)
	);
</script>

{#if child}
	{@render child({ props: mergedProps, checked, indeterminate })}
{:else}
	<button {...mergedProps}>
		{@render children?.()}
	</button>
{/if}
