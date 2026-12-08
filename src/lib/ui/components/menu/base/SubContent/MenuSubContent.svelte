<script lang="ts">
	import { getContext, hasContext, type Snippet } from 'svelte';
	import * as FloatingMenu from '../../../floatingmenu/index.js';
	import type { MenuSubState } from '../../index.ts';
	import { mergeProps } from '../../../../utils/merge-props.ts';
	import type { HTMLAttributes } from 'svelte/elements';
	import { focusUtils } from '../../../../utils/focus.ts';
	import {
		MENU_ITEM_SELECTOR,
		MENU_VARIANT_BEHAVIOR,
		type MenuVariantBehavior
	} from '../menu-behavior.ts';

	let {
		children,
		child,
		ref = $bindable(),
		side = 'right',
		align,
		offset = -5,
		padding,
		fitViewport,
		...rest
	}: {
		children?: Snippet<[]>;
		child?: Snippet<[{ props: Record<string, any> }]>;
		ref?: HTMLDivElement;
	} & FloatingMenu.FloatingMenuContentProps &
		HTMLAttributes<HTMLDivElement> = $props();

	let state = getContext<MenuSubState>('MENU_SUB_ROOT');
	const variantBehavior = hasContext(MENU_VARIANT_BEHAVIOR)
		? getContext<MenuVariantBehavior>(MENU_VARIANT_BEHAVIOR)
		: null;

	const menuItemSelector = MENU_ITEM_SELECTOR;

	$effect(() => {
		state.contentNode = ref ?? null;
	});

	const mergedProps = $derived(
		mergeProps(rest, {
			onmouseenter: () => {
				state.cancelClose();
			},
			onmouseleave: (event: MouseEvent) => {
				const next = event.relatedTarget as HTMLElement | null;
				if (next?.closest('[data-menu-sub-content]')) return;
				state.close();
			},
			onkeydown: (event: KeyboardEvent) => {
				if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
					const target = event.target as HTMLElement;
					if (target.hasAttribute('data-menu-sub-trigger')) {
						event.stopPropagation();
						return;
					}

					const handledByVariant = variantBehavior?.handleHorizontalInSubContent?.({
						event,
						key: event.key,
						target,
						closeSubmenu: () => {
							state.close();
						},
						focusSubTrigger: () => {
							state.triggerNode?.focus({ preventScroll: true });
						}
					});

					if (handledByVariant) {
						return;
					}

					if (event.key === 'ArrowLeft') {
						event.preventDefault();
						event.stopPropagation();
						state.close();
						queueMicrotask(() => {
							state.triggerNode?.focus({ preventScroll: true });
						});
					}

					return;
				}

				const map: Record<string, 1 | -1 | 'home' | 'end'> = {
					ArrowDown: 1,
					ArrowUp: -1,
					Home: 'home',
					End: 'end'
				};

				const dir = map[event.key];
				if (!dir || !ref) return;

				event.preventDefault();
				event.stopPropagation();

				const active = document.activeElement as HTMLElement | null;
				const fallbackFirst = ref.querySelector<HTMLElement>(menuItemSelector);
				if (!fallbackFirst) return;

				const current = active && ref.contains(active) ? active : fallbackFirst;

				focusUtils.shift({
					current,
					dir,
					container: ref,
					selector: menuItemSelector,
					loop: true
				});
			},
			'data-menu-sub-content': ''
		})
	);
</script>

{#if state.isOpen}
	<FloatingMenu.Content {side} {align} {offset} {padding} {fitViewport} bind:ref>
		{#snippet content({ props })}
			{#if child}
				{@render child({ props: mergeProps(props, mergedProps) })}
			{:else}
				<div {...mergeProps(props, mergedProps)}>
					{@render children?.()}
				</div>
			{/if}
		{/snippet}
	</FloatingMenu.Content>
{/if}
