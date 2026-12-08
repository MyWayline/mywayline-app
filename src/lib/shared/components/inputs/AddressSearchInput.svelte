<script lang="ts">
    import { Button, Input, Select } from '#lib';
    import { generateId } from '#lib/shared/utils/MiscUtils.ts';
    import FloatingMenuAnchor from '#lib/ui/components/floatingmenu/base/Anchor/FloatingMenuAnchor.svelte';
    import { LocateFixed, MapPin, Search, X } from '@lucide/svelte';
    import { addressService } from '#lib/shared/services/address.service.ts';
    import type { AddressFeature } from '#lib/shared/types/Address.types.ts';
    import { geolocationService } from '#lib/shared/services/geolocation.service.ts';

    let {
        value = $bindable(''),
        onaddressselect,
        minChars = 3,
        ...rest
    }: Input.StyledInputProps & {
        onaddressselect?: (feature: AddressFeature) => void;
        minChars?: number;
    } = $props();

    const optionId = (index: number) => `${listId}-option-${index}`;
    const listId = generateId();

    let isLocatingGps = $state(false);
    let isOpen = $state(false);
    let isLoadingPopoverResults = $state(false);
    let anchorWidth = $state(0);
    let results = $state.raw<AddressFeature[]>([]);

    let debounceTimer: ReturnType<typeof setTimeout> | undefined;
    let controller: AbortController | undefined;

    const generateTitle = ({ properties: p }: AddressFeature) => {
        const street = p.street
            ? `${p.street}${p.housenumber ? ` ${p.housenumber}, ${p.district}, ${p.country}` : ''}`
            : '';
        return street || p.name || 'Unnamed place';
    };

    const generateSubtitle = ({ properties: p }: AddressFeature) => {
        const hasStreet = !!p.street;
        const place = [p.postcode, p.city ?? p.district].filter(Boolean).join(' ');
        return [hasStreet && p.name ? p.name : '', place, p.country]
            .filter(Boolean)
            .join(', ');
    };

    const generateUniqueKey = (feature: AddressFeature, index: number) =>
        feature.properties.osm_id
            ? `${feature.properties.osm_type}${feature.properties.osm_id}`
            : String(index);

    const resetSearchAction = () => {
        clearTimeout(debounceTimer);
        controller?.abort();
    };

    const handleInput = () => {
        resetSearchAction();

        if (value.trim().length < minChars) {
            results = [];
            isLoadingPopoverResults = false;
            isOpen = false;
            return;
        }

        isLoadingPopoverResults = true;

        debounceTimer = setTimeout(async () => {
            controller = new AbortController();

            try {
                results = await addressService.search(value, {
                    limit: 5,
                    signal: controller.signal,
                });
            } catch (err) {
                if (err instanceof Error && err.name === 'AbortError') return;

                results = [];
            } finally {
                if (!controller.signal.aborted) {
                    isLoadingPopoverResults = false;
                    isOpen = true;
                }
            }
        }, 300);
    };

    const selectItemClicked = (feature: AddressFeature) => {
        resetSearchAction();
        value = generateTitle(feature);

        results = [];
        isLoadingPopoverResults = false;
        isOpen = false;
        onaddressselect?.(feature);
    };

    const handleGpsLocationRequest = async () => {
        if (isLocatingGps) return;

        isLocatingGps = true;

        try {
            const location = await geolocationService.getCurrentLocation();
            if (!location) return;
            const result = await addressService.locationToAddress(
                location.coords.longitude,
                location.coords.latitude
            );

            if (result.length > 0) {
                selectItemClicked(result[0]);
            }
        } catch (err) {
            console.error(err);
        } finally {
            isLocatingGps = false;
        }
    };
</script>

<Select.Root bind:isOpen>
    <FloatingMenuAnchor>
        {#snippet anchor({ props })}
            <div
                {...props}
                bind:clientWidth={anchorWidth}
                class="flex w-full items-center rounded-lg border border-border bg-background px-3 h-11 focus-within:ring-2 focus-within:ring-focus"
            >
                <Search size={16} class="shrink-0 text-muted-foreground" />

                <Input.Styled
                    {...rest}
                    bind:value
                    role="combobox"
                    autocomplete="off"
                    aria-expanded={isOpen}
                    aria-autocomplete="list"
                    oninput={handleInput}
                    onfocus={() => {
                        if (results.length > 0) isOpen = true;
                    }}
                    onblur={() => (isOpen = false)}
                    class="flex-1 min-w-0 border-0 bg-transparent shadow-none focus:ring-0 focus:ring-offset-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                />

                {#if value}
                    <Button.Root
                        variant="ghost"
                        iconOnly
                        onclick={() => {
                            value = '';
                            results = [];
                            isOpen = false;
                            resetSearchAction();
                        }}
                        onmousedown={(event) => event.preventDefault()}
                        aria-label="Clear search"
                        class="size-8 shrink-0 text-muted-foreground hover:text-foreground"
                    >
                        <X size={18} />
                    </Button.Root>
                {/if}

                <div class="mx-1.5 flex h-5 w-px shrink-0 bg-border"></div>

                <Button.Root
                    variant="ghost"
                    iconOnly
                    isLoading={isLocatingGps}
                    onclick={handleGpsLocationRequest}
                    aria-label="Use current location"
                    class="size-8 shrink-0 text-muted-foreground hover:text-foreground"
                >
                    {#if !isLocatingGps}
                        <LocateFixed size={18} />
                    {/if}
                </Button.Root>
            </div>
        {/snippet}
    </FloatingMenuAnchor>

    <Select.Content
        side="bottom"
        align="start"
        offset={4}
        fitViewport
        enableFocusTrap={false}
        class="p-1"
        onmousedown={(event: MouseEvent) => event.preventDefault()}
    >
        <div style:width="{anchorWidth}px" class="flex flex-col gap-0.5">
            {#each results as result, index (generateUniqueKey(result, index))}
                <Select.Item
                    value={generateUniqueKey(result, index)}
                    id={optionId(index)}
                    class="min-h-12 px-2.5"
                    onSelect={() => selectItemClicked(result)}
                >
                    <span class="flex items-center gap-3">
                        <span
                            class="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent"
                        >
                            <MapPin size={18} class="text-accent-foreground" />
                        </span>
                        <span class="flex min-w-0 flex-col">
                            <span class="truncate text-[15px] font-medium">
                                {generateTitle(result)}
                            </span>
                            {#if generateSubtitle(result)}
                                <span class="truncate text-xs text-muted-foreground">
                                    {generateSubtitle(result)}
                                </span>
                            {/if}
                        </span>
                    </span>
                </Select.Item>
            {:else}
                <p class="px-2.5 py-3 text-sm text-muted-foreground">
                    {isLoadingPopoverResults
                        ? 'Searching…'
                        : 'No matches. Try a street and city.'}
                </p>
            {/each}
        </div>
    </Select.Content>
</Select.Root>
