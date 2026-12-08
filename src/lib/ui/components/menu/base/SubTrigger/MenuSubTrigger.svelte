<script lang="ts">
	import { getContext, type Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import * as FloatingMenu from '../../../floatingmenu/index.js';
	import type { MenuSubState } from '../../index.ts';
	import { mergeProps } from '../../../../utils/merge-props.ts';
	import { withRef } from '../../../../utils/ref-attachment.ts';
	import { focusUtils } from '../../../../utils/focus.ts';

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

	const state = getContext<MenuSubState>('MENU_SUB_ROOT');

	$effect(() => {
		state.triggerNode = ref ?? null;
	});

	let timeout: ReturnType<typeof setTimeout> | null = null;

	const openSubmenu = () => {
		state.cancelClose();
		if (timeout) {
			clearTimeout(timeout);
			timeout = null;
		}
		if (!state.isOpen) {
			state.open();
		}
	};

	const onMouseEnter = () => {
		if (disabled) return;
		state.cancelClose();
		if (timeout) {
			clearTimeout(timeout);
			timeout = null;
		}
		timeout = setTimeout(() => {
			state.open();
			timeout = null;
		}, state.delayDuration);
	};

	const onMouseLeave = () => {
		if (disabled) return;
		if (timeout) {
			clearTimeout(timeout);
			timeout = null;
		}
		state.close();
	};

	const onClick = (event: MouseEvent) => {
		if (disabled) return;
		event.preventDefault();
		openSubmenu();
	};

	const onKeyDown = (event: KeyboardEvent) => {
		if (disabled) return;
		if (event.key === 'ArrowRight') {
			event.preventDefault();
			state.cancelClose();
			if (timeout) {
				clearTimeout(timeout);
				timeout = null;
			}
			state.isOpen = true;

			queueMicrotask(() => {
				const content = state.contentNode;
				if (!content) return;
				focusUtils.auto(content, {
					selector:
						'[data-menu-item], [data-menu-checkbox-item], [data-menu-radiogroup-item], [data-menu-sub-trigger]',
					select: 'first'
				});
			});
		}
	};

	const mergedProps = $derived(
		mergeProps(
			rest,
			{
				onmouseenter: onMouseEnter,
				onmouseleave: onMouseLeave,
				onclick: onClick,
				onkeydown: onKeyDown,
				tabindex: disabled ? undefined : -1,
				'aria-haspopup': 'dialog',
				'aria-expanded': state.isOpen,
				'aria-disabled': disabled,
				'data-disabled': disabled ? '' : undefined,
				'data-state': state.isOpen ? 'open' : 'closed',
				'data-menu-sub-trigger': ''
			},
			withRef((el) => (ref = el as HTMLButtonElement))
		)
	);
</script>

<FloatingMenu.Anchor {...rest}>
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
