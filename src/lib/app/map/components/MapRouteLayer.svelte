<script lang="ts">
    import type { Feature, LineString, Position } from 'geojson';
    import { getMapContext } from './mapContext.svelte';
    import { generateId } from '#lib/shared/utils/MiscUtils.ts';
    import type { Map } from 'maplibre-gl';

    let {
        coordinates = [],
        color = '#3b82f6',
        width = 4,
    }: { coordinates?: Position[]; color?: string; width?: number } = $props();

    const mapContext = getMapContext();

    $effect(() => {
        const map = mapContext.map;
        if (map) {
            map.once('load', init);
        }
    });

    const getRouteData = (): Feature<LineString> => ({
        type: 'Feature',
        properties: {},
        geometry: {
            type: 'LineString',
            coordinates,
        },
    });

    const init = () => {
        const map = mapContext.map;

        if (!map) return;
        setupRoute(map);
    };

    const setupRoute = (map: Map) => {
        const id = generateId();
        const sourceId = `route-source-${id}`;
        const layerId = `route-layer-${id}`;

        if (map.getSource(sourceId)) return;

        map.addSource(sourceId, {
            type: 'geojson',
            data: getRouteData(),
        });

        map.addLayer({
            id: layerId,
            type: 'line',
            source: sourceId,
            layout: {
                'line-cap': 'round',
                'line-join': 'round',
            },
            paint: {
                'line-color': color,
                'line-width': width,
                'line-opacity': 1,
            },
        });
    };
</script>
