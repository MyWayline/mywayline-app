<script lang="ts">
    import { Button, FlowForm, Input, Switch, Tabs, ToggleGroup } from '#lib';
    import ColorSelector from '#lib/shared/components/inputs/ColorSelector.svelte';
    import {
        ChevronRight,
        House,
        LocateFixed,
        Map,
        MapPin,
        TextAlignStart,
    } from '@lucide/svelte';
    import type { SavedLocationForm } from './models/SavedLocationForm';
    import AddressSearchInput from '#lib/shared/components/inputs/AddressSearchInput.svelte';
    import type { AddressFeature } from '#lib/shared/types/Address.types.ts';
    import { addressService } from '#lib/shared/services/address.service.ts';
    import { untrack } from 'svelte';
    import { generateAddressLabel } from '../utils/AddressUtils';

    let { values = $bindable(), mode }: FlowForm.FlowFormProps<SavedLocationForm> =
        $props();

    let addressInfo = $state<AddressFeature | null>(null);
    let surpressLoad = false;

    const handleAddressSelected = (feature: AddressFeature) => {
        surpressLoad = true;
        values.long = feature.geometry.coordinates[0];
        values.lat = feature.geometry.coordinates[1];
        addressInfo = feature;
    };

    $effect(() => {
        if (surpressLoad) {
            surpressLoad = false;
            return;
        }

        const { long, lat } = values;

        const coordinatesUnchanged = untrack(() => {
            const [currentLong, currentLat] = addressInfo?.geometry.coordinates ?? [];

            return long === currentLong && lat === currentLat;
        });

        if (long == null || lat == null || coordinatesUnchanged) {
            addressInfo = null;
            return;
        }

        const resolveAddress = async () => {
            const result = await addressService.locationToAddress(long, lat);
            addressInfo = result[0];
        };

        resolveAddress();
    });
</script>

<div class="flex justify-between items-center">
    <Input.Styled
        bind:value={values.name}
        placeholder="Name"
        appearance="plain"
        inputClass="w-full font-semibold text-2xl placeholder:text-muted-foreground"
    />
    <ColorSelector bind:value={values.color} />
</div>
<hr class="bg-muted h-0.5 border-none rounded-full mb-4 mt-2" />
<div class="flex flex-col gap-4">
    <FlowForm.Link to="map">
        <div class="flex justify-between items-center">
            <div class="flex gap-2 items-center">
                <MapPin class="text-muted-foreground" size={20} />
                <label class="text-sm font-medium" for="home-switch">Location</label>
            </div>
            <div class="text-muted-foreground flex gap-2">
                <p class="text-sm">Use Map</p>
                <ChevronRight class=" shrink-0" size={20} />
            </div>
        </div>
    </FlowForm.Link>
    <AddressSearchInput
        onaddressselect={handleAddressSelected}
        placeholder="Search..."
        variant="ghost"
    />
    <p class="text-sm text-muted-foreground">
        {addressInfo
            ? generateAddressLabel(addressInfo)
            : values.lat && values.long
              ? "Wow! We selected that point but couldn't find a name for it!"
              : 'No address selected yet.'}
    </p>
    <hr class="bg-muted h-0.5 border-none rounded-full" />
    <div class="flex justify-between items-center">
        <div class="flex gap-2 items-center">
            <House class="text-muted-foreground" size={20} />
            <label for="home-switch" class="text-sm font-medium">Is home?</label>
        </div>
        <Switch.Root bind:checked={values.isHome} id="home-switch" size="md"
        ></Switch.Root>
    </div>
    <hr class="bg-muted h-0.5 border-none rounded-full" />
    <div class="flex justify-between items-center">
        <TextAlignStart class="text-muted-foreground" size={20} />

        <Input.Styled
            variant="none"
            class="h-6"
            bind:value={values.description}
            placeholder="Notes..."
        />
    </div>
</div>
