<script lang="ts">
	import { setContext, type Snippet } from 'svelte';
	import { type MenuState } from '../index.ts';
	import * as FloatingMenu from '../../floatingmenu/index.ts';

	let {
		children,
		isOpen = $bindable(false),
		anchor
	}: { children?: Snippet<[]>; isOpen?: boolean; anchor?: HTMLElement } = $props();

	const id = Math.random().toString(36).slice(2, 10);

	setContext<MenuState>('MENU_ROOT', {
		get isOpen() {
			return isOpen;
		},
		triggerId: `menu-trigger-${id}`,
		contentId: `menu-content-${id}`,
		open: () => {
			isOpen = true;
		},
		close: () => {
			isOpen = false;
		},
		toggle: () => {
			isOpen = !isOpen;
		}
	});
</script>

<FloatingMenu.Base {anchor}>
	{@render children?.()}
</FloatingMenu.Base>
