<script lang="ts">
	import { setContext, type Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { mergeProps } from '../../../../utils/merge-props.ts';
	import { type MenuRadioGroupState } from '../../index.ts';
	import { withRef } from '../../../../utils/ref-attachment.ts';

	let {
		ref,
		value = $bindable(''),
		onValueChanged,
		child,
		children,
		...rest
	}: {
		ref?: HTMLDivElement;
		value: string;
		onValueChanged?: (value: string) => void;
		child?: Snippet<[{ props: Record<string, any> }]>;
		children?: Snippet<[]>;
	} & HTMLAttributes<HTMLDivElement> = $props();

	setContext<MenuRadioGroupState>('MENU_RADIOGROUP', {
		toggleItem: (newValue: string) => {
			value = newValue;
			onValueChanged?.(value);
		},
		get value() {
			return value;
		}
	});

	const mergedProps = $derived(
		mergeProps(
			rest,
			{
				'data-menu-radiogroup': '',
				role: 'radiogroup'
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
