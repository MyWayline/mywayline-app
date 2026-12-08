<script lang="ts">
	import { setContext, type Snippet } from 'svelte';
	import { type DialogState } from '../index.ts';

	let {
		isOpen = $bindable(false),
		children
	}: {
		isOpen?: boolean;
		children?: Snippet<[]>;
	} = $props();

	const prefix = Math.random().toString(36);
	const contentId = `dialog-content-${prefix}`;
	const titleId = `dialog-title-${prefix}`;
	const descriptionId = `dialog-description-${prefix}`;

	setContext<DialogState>('DIALOG_ROOT', {
		get isOpen() {
			return isOpen;
		},
		toggleState() {
			console.log(isOpen);
			isOpen = !isOpen;
		},
		contentId,
		titleId,
		descriptionId
	});
</script>

{@render children?.()}
