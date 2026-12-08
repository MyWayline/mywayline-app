<script lang="ts">
	import { getContext } from 'svelte';
	import { mergeProps } from '../../../../utils/merge-props.ts';
	import { withRef } from '../../../../utils/ref-attachment.ts';
	import { withPortal } from '../../../../utils/portal.ts';
	import { focusUtils } from '../../../../utils/focus.ts';
	import { preventScroll } from '../../../../utils/preventOusideInteraction.ts';
	import type { DialogContentProps } from '../../index.ts';

	let {
		children,
		child,
		ref = $bindable(),
		overlayRef = $bindable(),
		ignoreOutsideClick = false,
		ignoreEscape = false,
		enableFocusTrap = true,
		preventScroll: shouldPreventScroll = false,
		...rest
	}: DialogContentProps = $props();

	const state = getContext<any>('DIALOG_ROOT');

	$effect(() => {
		if (state.isOpen && ref) {
			let trapCleanup: (() => void) | undefined;
			let unblock: (() => void) | undefined;

			if (enableFocusTrap) {
				focusUtils
					.trap(ref, {
						autoFocus: true,
						restoreFocus: true
					})
					.then((cleanup) => {
						trapCleanup = cleanup;
					});
			}

			if (shouldPreventScroll) {
				unblock = preventScroll(ref);
			}

			return () => {
				trapCleanup?.();
				unblock?.();
			};
		}
	});

	const handleKeydown = (e: KeyboardEvent) => {
		if (!ignoreEscape && e.key === 'Escape' && state.isOpen) state.toggleState();
	};

	const mergedProps = $derived(
		mergeProps(
			rest,
			{
				id: state.contentId,
				role: 'dialog',
				'aria-modal': 'true',
				'aria-labelledby': state.titleId,
				'aria-describedby': state.descriptionId,
				'data-state': state.isOpen ? 'open' : 'closed',
				'data-dialog-content': '',
				tabindex: -1,
				style: {
					'z-index': 51,
					position: 'fixed',
					top: '50%',
					left: '50%',
					transform: 'translate(-50%, -50%)',
					'overflow-y': 'auto'
				}
			},
			withRef((el) => (ref = el as HTMLDivElement)),
			withPortal()
		)
	);
</script>

<svelte:window onkeydown={handleKeydown} />

{#if state.isOpen}
	{#if child}
		{@render child({ props: mergedProps })}
	{:else}
		<div {...mergedProps}>
			{@render children?.()}
		</div>
	{/if}
{/if}

<style>
	[data-dialog-content] {
		display: flex;
		flex-direction: column;
	}
</style>
