<script lang="ts">
    import { onMount } from 'svelte';
    import { getMapContext } from './mapContext.svelte';
    import type { FeatureCollection, Feature, Point } from 'geojson';
    import { Map, type MapGeoJSONFeature, MapMouseEvent } from 'maplibre-gl';
    import { generateId } from '#lib/shared/utils/MiscUtils.ts';
    import { type MarkerFeatureCollection } from '../types/Map.types';

    let {
        points,
        onmarkerclick,
        minzoom = 4,
    }: {
        onmarkerclick?: (id: number) => void;
        points?: MarkerFeatureCollection;
        minzoom?: number;
    } = $props();

    const mapContext = getMapContext();

    $effect(() => {
        const map = mapContext.map;
        if (map) {
            map.once('load', init);
        }
    });

    const init = () => {
        const map = mapContext.map;

        if (!map) return;
        setupMarkerLayers(map);
    };

    const setupMarkerLayers = (map: Map) => {
        if (!points) return;
        const randomId = generateId();
        const sourceId = `markers-source-${randomId}`;
        const layerId = `markers-layer-${randomId}`;

        // Check if such source already exist (hopefully shouldn't else very unlucky)
        if (map.getSource(sourceId)) return;

        map.addSource(sourceId, {
            type: 'geojson',
            data: points,
        });

        map.addLayer({
            id: layerId,
            type: 'circle',
            minzoom: minzoom,
            source: sourceId,
            paint: {
                'circle-radius': 6,
                'circle-color': '#3b82f6',
                'circle-stroke-width': 2,
                'circle-stroke-color': '#ffffff',
            },
        });

        map.on('click', layerId, handleMarkerClick);
    };

    const handleMarkerClick = (e: MapMouseEvent & { features?: MapGeoJSONFeature[] }) => {
        if (!e.features?.length) return;
        const feature = e.features[0];

        onmarkerclick?.(feature.properties.id);
    };
</script>
