<script lang="ts">
    import { mapWebSocketLocationService } from '../services/mapWebsocket.service.svelte';
    import type { WebsocketPositionModel } from '../types/MapLocationWebsocket.types';
    import { getTransportIcon } from '../utils/TransportTypeUtils';
    import { getMapContext } from './mapContext.svelte';
    import MapDomMarker from './MapDomMarker.svelte';

    const mapContext = getMapContext();

    $effect(() => {
        mapWebSocketLocationService.connect();
        if (!mapContext.map) return;

        mapContext.map.on('load', () => {
            updateMapPosition();
        });

        mapContext.map.on('moveend', () => {
            updateMapPosition();
        });
    });

    const updateMapPosition = () => {
        const map = mapContext.map;
        if (!map || !mapWebSocketLocationService.connected) return;

        const bounds = map.getBounds();

        const position: WebsocketPositionModel = {
            minLat: bounds.getSouth(),
            maxLat: bounds.getNorth(),
            minLon: bounds.getWest(),
            maxLon: bounds.getEast(),
            zoom: map.getZoom(),
        };

        mapWebSocketLocationService.updatePosition(position);
    };
</script>

{#each mapWebSocketLocationService.stationLocations.values() as location (location.id)}
    {@const TransportIcon = getTransportIcon(location.transportTypes)}
    <MapDomMarker latitude={location.latitude} longitude={location.longitude}>
        <div class="flex flex-col items-center">
            <div
                class="flex mb-1 max-w-56 items-center gap-2 rounded-lg border border-border bg-bg-primary px-3 py-2 shadow-lg shadow-black/15"
            >
                <div
                    class="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-muted text-accent"
                >
                    <TransportIcon size={18} />
                </div>

                <span class="text-sm font-semibold text-main-foreground">
                    {location.name}
                </span>
            </div>

            <div
                class="h-3 w-3 rounded-full border-[3px] border-bg-primary bg-primary shadow-md"
            ></div>
        </div>
    </MapDomMarker>
{/each}
