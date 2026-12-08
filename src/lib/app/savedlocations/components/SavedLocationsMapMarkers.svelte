<script lang="ts">
    import { Button, Map } from '#lib';
    import { House, Navigation, MapPin } from '@lucide/svelte';
    import { savedLocationStore } from '../stores/savedLocation.svelte';
    import { getContrastColor } from '#lib/shared/utils/MiscUtils.ts';
    import NormalBottomSheet from '#lib/shared/components/BottomSheet/NormalBottomSheet.svelte';
    import type { SavedLocation } from '../models/savedLocation.model';
    import { addressService } from '#lib/shared/services/address.service.ts';
    import { generateAddressLabel } from '../utils/AddressUtils';
    import { navigationUtils } from '#lib/shared/utils/Navigation.ts';

    import * as BottomSheet from 'svelte-bottom-sheet';
    const locations = $derived(savedLocationStore.savedLocations);

    let selectedLocation = $state<SavedLocation | null>(null);
    let isInfoSheetOpen = $state(false);
    let address = $state<null | string>(null);
    let isAddressLoading = $state(false);

    const handleMarkerClicked = async (location: SavedLocation) => {
        isInfoSheetOpen = true;
        selectedLocation = location;
        if (selectedLocation) isInfoSheetOpen = true;

        isAddressLoading = true;
        const result = await addressService.locationToAddress(location.lng, location.lat);
        isAddressLoading = false;

        if (!result) {
            return;
        }

        address = result[0]
            ? generateAddressLabel(result[0])
            : "Wow! You selected a point we couldn't find a name for!";
    };

    let text =
        'Tabellen und Preislisten. Dezimalstellen, Währungsbeträge und Spaltenwerte stehen exakt bündig untereinander. Tabellen und Preislisten. Dezimalstellen, Währungsbeträge und Spaltenwerte stehen exakt bündig untereinander.';
</script>

{#each locations as location (location.id)}
    <Map.DomMarker latitude={location.lat} longitude={location.lng}>
        <Button.Base
            onclick={(event) => {
                event.stopPropagation();
                handleMarkerClicked(location);
            }}
            class="size-8 flex items-center justify-center rounded-full"
            style="color: {getContrastColor(
                location.color
            )}; background-color: {location.color}"
        >
            {#if location.isHome}
                <House size={20} />
            {:else}
                <MapPin size={20} />
            {/if}
        </Button.Base>
    </Map.DomMarker>
{/each}

<NormalBottomSheet fitContent bind:isOpen={isInfoSheetOpen}>
    {#if selectedLocation}
        <div class="flex flex-col p-6 gap-4 h-max">
            <div class="flex items-center gap-4">
                <div
                    class="size-14 flex items-center justify-center rounded-lg"
                    style:background-color={selectedLocation.color}
                >
                    <span style="color: {getContrastColor(selectedLocation.color)}">
                        {#if selectedLocation.isHome}
                            <House size={28} />
                        {:else}
                            <MapPin size={28} />
                        {/if}
                    </span>
                </div>
                <div class="flex flex-col">
                    <div class="flex items-center gap-2">
                        <h2 class="text-xl font-semibold leading-tight">
                            {selectedLocation.name}
                        </h2>
                        {#if selectedLocation.isHome}
                            <span
                                class="rounded-full bg-bg-secondary px-2.5 py-1 text-xs font-medium text-muted-foreground"
                            >
                                Home
                            </span>
                        {/if}
                    </div>
                    <p class="mt-2 text-sm text-muted-foreground">Saved Location</p>
                </div>
            </div>
            <div class="h-px bg-border"></div>
            <div class="flex items-start gap-2">
                <div
                    class="flex size-9 items-center shrink-0 justify-center rounded-lg bg-muted"
                >
                    <Navigation size={16} class="text-muted-foreground" />
                </div>

                <div class="flex flex-col gap-1">
                    <p class="text-sm font-medium">Address</p>

                    {#if isAddressLoading}
                        <p class="text-sm text-muted-foreground">Finding address...</p>
                    {:else if address}
                        <p
                            class="text-sm leading-relaxed text-muted-foreground wrap-break-word"
                        >
                            {address}
                        </p>
                    {:else}
                        <p class="text-sm text-muted-foreground">Address unavailable</p>
                    {/if}
                </div>
            </div>
            <Button.Root
                onclick={() => navigationUtils.gotoWithReturn('/app/savedlocations')}
                >Manage</Button.Root
            >
        </div>
    {/if}
</NormalBottomSheet>
