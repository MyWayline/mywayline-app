<script lang="ts">
	import { getContext, hasContext, tick, type Snippet } from 'svelte';
	import * as FloatingMenu from '../../../floatingmenu/index.js';
	import type { MenuState } from '../../index.ts';
	import { mergeProps } from '../../../../utils/merge-props.ts';
	import type { HTMLAttributes } from 'svelte/elements';
	import { focusUtils } from '../../../../utils/focus.ts';
	import { preventScroll } from '../../../../utils/preventOusideInteraction.ts';
	import {
		DEFAULT_MENU_TRIGGER_SELECTOR,
		MENU_ITEM_SELECTOR,
		MENU_VARIANT_BEHAVIOR,
		type MenuVariantBehavior
	} from '../menu-behavior.ts';

	let {
		children,
		child,
		ref = $bindable(),
		side = 'bottom',
		align,
		offset,
		padding,
		fitViewport,
		ignoreOutsideClick = false,
		ignoreEscape = false,
		enableFocusTrap = true,
		preventScroll: shouldPreventScroll = false,
		loop = true,
		...rest
	}: {
		children?: Snippet<[]>;
		child?: Snippet<[{ props: Record<string, any> }]>;
		ref?: HTMLDivElement;
		ignoreOutsideClick?: boolean;
		ignoreEscape?: boolean;
		enableFocusTrap?: boolean;
		preventScroll?: boolean;
		loop?: boolean;
	} & FloatingMenu.FloatingMenuContentProps &
		HTMLAttributes<HTMLDivElement> = $props();

	let state = getContext<MenuState>('MENU_ROOT');
	const variantBehavior = hasContext(MENU_VARIANT_BEHAVIOR)
		? getContext<MenuVariantBehavior>(MENU_VARIANT_BEHAVIOR)
		: null;

	let cleanupFocusTrap: (() => void) | undefined;
	let cleanupInteraction: (() => void) | undefined;
	const menuItemSelector = MENU_ITEM_SELECTOR;

	const closeMenu = () => {
		if (state.isOpen) state.close();
	};

	$effect(() => {
		if (!state.isOpen) return;

		if (enableFocusTrap && ref) {
			focusUtils.trap(ref).then((cleanup) => {
				cleanupFocusTrap = cleanup;
			});
		}

		if (shouldPreventScroll && ref) {
			cleanupInteraction = preventScroll(ref);
		}

		(async () => {
			await tick();
			if (!ref) return;
			focusUtils.auto(ref, {
				selector: menuItemSelector,
				select: 'first'
			});
		})();

		return () => {
			cleanupFocusTrap?.();
			cleanupFocusTrap = undefined;
			cleanupInteraction?.();
			cleanupInteraction = undefined;
		};
	});

	const onDocumentPointerDown = (event: PointerEvent) => {
		if (!state.isOpen || ignoreOutsideClick) return;

		const target = event.target as HTMLElement;
		if (!target || !ref) return;
		if (ref.contains(target)) return;
		const triggerSelector = variantBehavior?.triggerSelector ?? DEFAULT_MENU_TRIGGER_SELECTOR;
		if (target.closest(triggerSelector)) return;
		closeMenu();
	};

	const onKeyDown = (event: KeyboardEvent) => {
		if (event.key === 'Tab') {
			event.preventDefault();
			return;
		}

		if (event.key === 'Escape' && !ignoreEscape) {
			event.preventDefault();
			closeMenu();
			document.getElementById(state.triggerId)?.focus({ preventScroll: true });
			return;
		}

		if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
			const target = event.target as HTMLElement;
			const handledByVariant = variantBehavior?.handleHorizontalInContent?.({
				event,
				key: event.key,
				target
			});
			if (handledByVariant) return;
		}

		const map: Record<string, 1 | -1 | 'home' | 'end'> = {
			ArrowDown: 1,
			ArrowRight: 1,
			ArrowUp: -1,
			ArrowLeft: -1,
			Home: 'home',
			End: 'end'
		};

		const dir = map[event.key];
		if (!dir || !ref) return;

		event.preventDefault();
		const active = document.activeElement as HTMLElement | null;
		const fallbackFirst = ref.querySelector<HTMLElement>(menuItemSelector);
		if (!fallbackFirst) return;

		const current = active && ref.contains(active) ? active : fallbackFirst;

		focusUtils.shift({
			current,
			dir,
			container: ref,
			selector: menuItemSelector,
			loop
		});
	};

	const mergedProps = $derived(
		mergeProps(rest, {
			id: state.contentId,
			'data-menu-content': '',
			role: 'menu',
			tabindex: -1,
			'aria-labelledby': state.triggerId,
			style: 'overscroll-behavior: contain;',
			onkeydown: onKeyDown
		})
	);
</script>

<svelte:document onpointerdown={onDocumentPointerDown} />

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
