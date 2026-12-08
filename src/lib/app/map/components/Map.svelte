<script lang="ts">
    import { Map, Marker, setWorkerUrl } from 'maplibre-gl';
    import 'maplibre-gl/dist/maplibre-gl.css';
    import { onMount, type Snippet } from 'svelte';
    import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
    import { setMapContext } from './mapContext.svelte';
    import AddressSearchInput from '#lib/shared/components/inputs/AddressSearchInput.svelte';
    import type { AddressFeature } from '#lib/shared/types/Address.types.ts';
    import { geolocationService } from '#lib/shared/services/geolocation.service.ts';
    import { Button } from '#lib';
    import { Locate, LocateFixed, MapPinned, Minus, Plus } from '@lucide/svelte';
    import { navigationUtils } from '#lib/shared/utils/Navigation.ts';

    let {
        enableSearchBar = false,
        map = $bindable(),
        children,
        onsearchselect,
        showUserLocation = true,
        zoomUserLocationAtStart = true,
        savedlocationLink = false,
    }: {
        enableSearchBar?: boolean;
        map?: Map | null;
        showUserLocation?: boolean;
        zoomUserLocationAtStart?: boolean;
        children?: Snippet<[]>;
        onsearchselect?: (feature: AddressFeature) => void;
        savedlocationLink?: boolean;
    } = $props();

    const defaultStyles = {
        dark: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
        light: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
    };

    let isCenteredOnUser = $state(false);

    let mapContainer: HTMLDivElement;
    let stopWatching: (() => Promise<void>) | null = null;

    let userMarker: Marker | null = null;

    let locationStreamPromise: Promise<void> | null = null;
    let lastUserCoordinates: [number, number] | null = null;

    let hasAutoZoomedToUserLocation = false;
    let shouldZoomOnNextLocation = false;

    onMount(() => {
        setWorkerUrl(workerUrl);
        map = new Map({
            container: mapContainer,
            style: defaultStyles.light,
            center: [0, 0],
            zoom: 1,
        });

        map.on('dragstart', () => {
            isCenteredOnUser = false;
        });

        map.on('load', async () => {
            if (!showUserLocation) return;

            try {
                if (!(await geolocationService.isPermissionGiven())) return;
                startUserLocationStream();
            } catch (error) {
                // todo remove later
                console.error('Could not track location: ', error);
            }
        });

        return () => {
            stopWatching?.();
        };
    });

    const handleLocationRequest = async () => {
        try {
            await geolocationService.tryRequestPermissions();

            if (!(await geolocationService.isPermissionGiven())) {
                return;
            }

            await startUserLocationStream(true);
        } catch (error) {
            // err
        }
    };

    const startUserLocationStream = async (requestZoom = false) => {
        if (!map) return;

        if (requestZoom) {
            shouldZoomOnNextLocation = true;
        }

        // We already have a location: zoom immediately.
        if (shouldZoomOnNextLocation && lastUserCoordinates) {
            zoomToUserLocation(lastUserCoordinates);
        }

        // A watcher is already running or starting.
        if (stopWatching || locationStreamPromise) {
            return locationStreamPromise;
        }

        const streamPromise = (async () => {
            stopWatching = await geolocationService.watchLocation(
                (position) => {
                    if (!map) return;

                    const coordinates: [number, number] = [
                        position.coords.longitude,
                        position.coords.latitude,
                    ];

                    lastUserCoordinates = coordinates;

                    // Create or update the user marker.
                    if (!userMarker) {
                        userMarker = new Marker({
                            color: '#4285F4',
                        })
                            .setLngLat(coordinates)
                            .addTo(map);
                    } else {
                        userMarker.setLngLat(coordinates);
                    }

                    // Determine whether this location update
                    // should trigger an automatic zoom.
                    const shouldAutoZoom =
                        zoomUserLocationAtStart && !hasAutoZoomedToUserLocation;

                    if (shouldZoomOnNextLocation || shouldAutoZoom) {
                        zoomToUserLocation(coordinates);
                    }
                },
                (error) => {
                    console.error('Could not track location:', error);
                }
            );
        })();

        locationStreamPromise = streamPromise;

        try {
            await streamPromise;
        } catch (error) {
            console.error('Could not start location stream:', error);
        } finally {
            if (locationStreamPromise === streamPromise) {
                locationStreamPromise = null;
            }
        }
    };

    const zoomToUserLocation = (coordinates: [number, number]) => {
        if (!map) return;

        map.flyTo({
            center: coordinates,
            zoom: 15,
            speed: 2,
            essential: true,
        });

        isCenteredOnUser = true;
        hasAutoZoomedToUserLocation = true;
        shouldZoomOnNextLocation = false;
    };

    setMapContext({
        get map() {
            return map;
        },
    });
</script>

<div bind:this={mapContainer} class="relative h-full w-full">
    {@render children?.()}

    <div class="absolute inset-x-0 top-0 z-10 p-4 pointer-events-none">
        <div class="flex items-start gap-3">
            <!-- Search bar -->
            {#if enableSearchBar}
                <div class="min-w-0 flex-1 max-w-lg pointer-events-auto">
                    <div class="rounded-lg bg-bg-primary shadow-md">
                        <AddressSearchInput
                            variant="none"
                            placeholder="Search location..."
                            onaddressselect={(feature) => onsearchselect?.(feature)}
                        />
                    </div>
                </div>
            {/if}

            <!-- Map controls -->
            <div class="ml-auto flex shrink-0 flex-col gap-2 pointer-events-auto">
                <div class="flex flex-col overflow-hidden rounded-lg shadow-md">
                    <Button.Root
                        iconOnly
                        variant="white"
                        class="rounded-none"
                        onclick={() => map?.zoomIn()}
                    >
                        <Plus />
                    </Button.Root>

                    <div class="h-px bg-border"></div>

                    <Button.Root
                        iconOnly
                        variant="white"
                        class="rounded-none"
                        onclick={() => map?.zoomOut()}
                    >
                        <Minus />
                    </Button.Root>
                </div>

                <Button.Root
                    iconOnly
                    variant="white"
                    class="rounded-lg shadow-md"
                    onclick={handleLocationRequest}
                >
                    {#if isCenteredOnUser}
                        <LocateFixed />
                    {:else}
                        <Locate />
                    {/if}
                </Button.Root>

                {#if savedlocationLink}
                    <Button.Root
                        iconOnly
                        variant="white"
                        class="rounded-lg shadow-md"
                        onclick={() =>
                            navigationUtils.gotoWithReturn('/app/savedlocations')}
                    >
                        <MapPinned />
                    </Button.Root>
                {/if}
            </div>
        </div>
    </div>
</div>
