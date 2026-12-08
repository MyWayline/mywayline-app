<script lang="ts">
    import { Button, FlowForm, Map } from '#lib';
    import { LngLat, Map as MapLibreMap, MapMouseEvent, Marker } from 'maplibre-gl';
    import type { MapSelectPositionForm } from './models/MapSelectPositionForm';
    import { ArrowLeft, LocateFixed, MapPin, MoveLeft } from '@lucide/svelte';
    import type { AddressFeature } from '#lib/shared/types/Address.types.ts';

    let { values = $bindable(), mode }: FlowForm.FlowFormProps<MapSelectPositionForm> =
        $props();

    let map = $state<MapLibreMap | null>();
    let markerElement: HTMLDivElement;
    let marker: Marker | null = $state(null);

    const updateMarker = (lngLat: LngLat, animate = true) => {
        if (!map || !Number.isFinite(lngLat.lng) || !Number.isFinite(lngLat.lat)) return;

        if (!marker) {
            marker = new Marker({
                element: markerElement,
                anchor: 'bottom',
            })
                .setLngLat(lngLat)
                .addTo(map);
        } else {
            marker.setLngLat(lngLat);
        }

        map.flyTo({
            center: lngLat,
            zoom: Math.max(14, map.getZoom()),
            speed: 2,
            curve: 1.4,
            essential: true,
            animate,
        });
    };

    const handleNewLatLng = (lngLat: LngLat) => {
        values.lat = lngLat.lat;
        values.long = lngLat.lng;
        updateMarker(lngLat);
    };

    const handleSelect = (event: MapMouseEvent) => {
        console.log('NEW MARKER');
        handleNewLatLng(event.lngLat);
    };

    const handleSearchSelect = (feature: AddressFeature) => {
        const [long, lat] = feature.geometry.coordinates;
        handleNewLatLng(new LngLat(long, lat));
    };

    // Register map interaction.
    $effect(() => {
        if (!map) return;

        map.on('click', handleSelect);

        return () => {
            map?.off('click', handleSelect);
        };
    });

    // Synchronize externally changed coordinates
    $effect(() => {
        const lat = values.lat;
        const long = values.long;

        if (!map || !lat || !long) {
            return;
        }

        const lngLat = new LngLat(long, lat);

        if (map.loaded()) {
            updateMarker(lngLat, false);
            return;
        }

        const handleLoad = () => updateMarker(lngLat, false);

        map.once('load', handleLoad);

        return () => {
            map?.off('load', handleLoad);
        };
    });
</script>

<div class="relative flex h-full min-h-0 flex-col overflow-hidden">
    <div class="z-10 flex shrink-0 items-center gap-3 pb-2">
        <FlowForm.Link back>
            <Button.Root
                variant="ghost"
                iconOnly
                class="size-10 shrink-0 rounded-full"
                aria-label="Go back"
            >
                <ArrowLeft class="size-5" />
            </Button.Root>
        </FlowForm.Link>

        <div>
            <h1 class="text-base font-semibold leading-tight">Select a position</h1>
            <p class="mt-0.5 text-xs text-muted-foreground">
                Tap on the map to place your pin
            </p>
        </div>
    </div>

    <div class="relative min-h-0 flex-1">
        <div data-carousel-nodrag class="absolute inset-0">
            <Map.Root
                bind:map
                enableSearchBar
                onsearchselect={handleSearchSelect}
                zoomUserLocationAtStart={!marker}
            >
                <div
                    bind:this={markerElement}
                    class="flex items-center justify-center text-accent drop-shadow-lg"
                >
                    <MapPin size={40} strokeWidth={2.5} fill="white" />
                </div>
            </Map.Root>
        </div>
    </div>
</div>
