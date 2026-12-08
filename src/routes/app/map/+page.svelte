<script lang="ts">
    import Map from '#lib/app/map/components/Map.svelte';
    import MapStationLayer from '#lib/app/map/components/MapStationLayer.svelte';
    import SavedLocationsMapMarkers from '#lib/app/savedlocations/components/SavedLocationsMapMarkers.svelte';
</script>

<div data-page-bg="primary" class="h-full w-full">
    <Map savedlocationLink>
        <SavedLocationsMapMarkers />
        <MapStationLayer />
    </Map>
</div>
