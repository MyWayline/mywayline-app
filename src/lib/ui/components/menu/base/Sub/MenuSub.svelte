<script lang="ts">
	import { onDestroy, setContext, type Snippet } from 'svelte';
	import * as FloatingMenu from '../../../floatingmenu/index.ts';
	import { type MenuSubState } from '../../index.ts';

	let {
		isOpen = $bindable(false),
		delayDuration = 0,
		children
	}: {
		isOpen?: boolean;
		delayDuration?: number;
		children?: Snippet<[]>;
	} = $props();

	let openTimeout: ReturnType<typeof setTimeout> | null = null;
	let closeTimeout: ReturnType<typeof setTimeout> | null = null;
	let closeRequested = $state(false);
	let triggerNode = $state<HTMLElement | null>(null);
	let contentNode = $state<HTMLElement | null>(null);
	let lastPointerPoint = $state<{ x: number; y: number } | null>(null);
	const corridorBuffer = 8;

	const isInsideRect = (point: { x: number; y: number }, rect: DOMRect) => {
		return (
			point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom
		);
	};

	const isPointInPolygon = (point: { x: number; y: number }, polygon: Array<[number, number]>) => {
		let inside = false;
		for (
			let index = 0, previousIndex = polygon.length - 1;
			index < polygon.length;
			previousIndex = index++
		) {
			const [currentX, currentY] = polygon[index];
			const [previousX, previousY] = polygon[previousIndex];
			const intersects =
				currentY > point.y !== previousY > point.y &&
				point.x <
					((previousX - currentX) * (point.y - currentY)) / (previousY - currentY) + currentX;
			if (intersects) inside = !inside;
		}
		return inside;
	};

	const getCorridorPolygon = (triggerRect: DOMRect, contentRect: DOMRect) => {
		const triggerCenterX = triggerRect.left + triggerRect.width / 2;
		const triggerCenterY = triggerRect.top + triggerRect.height / 2;
		const contentCenterX = contentRect.left + contentRect.width / 2;
		const contentCenterY = contentRect.top + contentRect.height / 2;
		const isHorizontal =
			Math.abs(contentCenterX - triggerCenterX) >= Math.abs(contentCenterY - triggerCenterY);

		if (isHorizontal) {
			if (contentRect.left >= triggerRect.right) {
				return [
					[triggerRect.right, Math.min(triggerRect.top, contentRect.top) - corridorBuffer],
					[contentRect.left, Math.min(triggerRect.top, contentRect.top) - corridorBuffer],
					[contentRect.left, Math.max(triggerRect.bottom, contentRect.bottom) + corridorBuffer],
					[triggerRect.right, Math.max(triggerRect.bottom, contentRect.bottom) + corridorBuffer]
				] as Array<[number, number]>;
			}

			return [
				[contentRect.right, Math.min(triggerRect.top, contentRect.top) - corridorBuffer],
				[triggerRect.left, Math.min(triggerRect.top, contentRect.top) - corridorBuffer],
				[triggerRect.left, Math.max(triggerRect.bottom, contentRect.bottom) + corridorBuffer],
				[contentRect.right, Math.max(triggerRect.bottom, contentRect.bottom) + corridorBuffer]
			] as Array<[number, number]>;
		}

		if (contentRect.top >= triggerRect.bottom) {
			return [
				[Math.min(triggerRect.left, contentRect.left) - corridorBuffer, triggerRect.bottom],
				[Math.max(triggerRect.right, contentRect.right) + corridorBuffer, triggerRect.bottom],
				[Math.max(triggerRect.right, contentRect.right) + corridorBuffer, contentRect.top],
				[Math.min(triggerRect.left, contentRect.left) - corridorBuffer, contentRect.top]
			] as Array<[number, number]>;
		}

		return [
			[Math.min(triggerRect.left, contentRect.left) - corridorBuffer, contentRect.bottom],
			[Math.max(triggerRect.right, contentRect.right) + corridorBuffer, contentRect.bottom],
			[Math.max(triggerRect.right, contentRect.right) + corridorBuffer, triggerRect.top],
			[Math.min(triggerRect.left, contentRect.left) - corridorBuffer, triggerRect.top]
		] as Array<[number, number]>;
	};

	const isPointerInSafeZone = (point: { x: number; y: number } | null) => {
		if (!point || !triggerNode || !contentNode) return false;

		const triggerRect = triggerNode.getBoundingClientRect();
		const contentRect = contentNode.getBoundingClientRect();
		if (isInsideRect(point, triggerRect) || isInsideRect(point, contentRect)) return true;

		return isPointInPolygon(point, getCorridorPolygon(triggerRect, contentRect));
	};

	const clearOpenTimeout = () => {
		if (openTimeout) {
			clearTimeout(openTimeout);
			openTimeout = null;
		}
	};

	const clearCloseTimeout = () => {
		if (closeTimeout) {
			clearTimeout(closeTimeout);
			closeTimeout = null;
		}
	};

	const open = () => {
		clearCloseTimeout();
		closeRequested = false;
		clearOpenTimeout();

		openTimeout = setTimeout(() => {
			isOpen = true;
			openTimeout = null;
		}, delayDuration);
	};

	const close = () => {
		clearOpenTimeout();
		clearCloseTimeout();
		closeRequested = true;

		closeTimeout = setTimeout(() => {
			closeTimeout = null;
			if (!isPointerInSafeZone(lastPointerPoint)) {
				isOpen = false;
				closeRequested = false;
			}
		}, delayDuration);
	};

	const cancelClose = () => {
		clearCloseTimeout();
		closeRequested = false;
	};

	onDestroy(() => {
		clearOpenTimeout();
		clearCloseTimeout();
	});

	$effect(() => {
		if (!isOpen) {
			lastPointerPoint = null;
			return;
		}

		const doc = triggerNode?.ownerDocument ?? contentNode?.ownerDocument ?? document;
		const onPointerMove = (event: PointerEvent) => {
			lastPointerPoint = { x: event.clientX, y: event.clientY };
			if (closeRequested && !isPointerInSafeZone(lastPointerPoint)) {
				closeRequested = false;
				clearCloseTimeout();
				isOpen = false;
			}
		};

		doc.addEventListener('pointermove', onPointerMove);
		return () => doc.removeEventListener('pointermove', onPointerMove);
	});

	setContext<MenuSubState>('MENU_SUB_ROOT', {
		get isOpen() {
			return isOpen;
		},
		set isOpen(value: boolean) {
			isOpen = value;
		},
		get delayDuration() {
			return delayDuration;
		},
		get triggerNode() {
			return triggerNode;
		},
		set triggerNode(value: HTMLElement | null) {
			triggerNode = value;
		},
		get contentNode() {
			return contentNode;
		},
		set contentNode(value: HTMLElement | null) {
			contentNode = value;
		},
		open,
		close,
		cancelClose
	});
</script>

<FloatingMenu.Base>
	{@render children?.()}
</FloatingMenu.Base>
