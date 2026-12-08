<script lang="ts">
    import type { Snippet } from 'svelte';
    import { Marker, type MarkerOptions } from 'maplibre-gl';
    import { getMapContext } from './mapContext.svelte';

    let {
        longitude,
        latitude,
        children,
        options,
    }: {
        longitude: number;
        latitude: number;
        children?: Snippet;
        options?: Omit<MarkerOptions, 'element'>;
    } = $props();

    const mapContext = getMapContext();

    let element: HTMLDivElement;
    let marker: Marker | undefined;

    $effect(() => {
        const map = mapContext.map;
        if (!map) return;

        marker = new Marker({ ...options, element })
            .setLngLat([longitude, latitude])
            .addTo(map);

        return () => {
            marker?.remove();
            marker = undefined;
        };
    });

    $effect(() => {
        marker?.setLngLat([longitude, latitude]);
    });
</script>

<div bind:this={element}>
    {@render children?.()}
</div>
