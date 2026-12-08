<script lang="ts">
    import Map from '#lib/app/map/components/Map.svelte';
    import SavedLocationsMapMarkers from '#lib/app/savedlocations/components/SavedLocationsMapMarkers.svelte';
</script>

<div data-page-bg="primary" class="h-full w-full">
    <Map>
        <SavedLocationsMapMarkers />
    </Map>
</div>
