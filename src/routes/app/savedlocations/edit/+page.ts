import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { savedLocationStore } from '#lib/app/savedlocations/stores/savedLocation.svelte.ts';
import { savedLocationService } from '#lib/app/savedlocations/services/savedLocation.service.ts';

export const load: PageLoad = async ({ url }) => {
    const itemId = url.searchParams.get('id');

    if (!itemId) {
        error(400, 'A location ID is required to edit a location');
    }

    const location = savedLocationStore.getLocationById(itemId);

    // Location is already available - return immediately and then fetch the live data from api
    if (location) {
        const result = await savedLocationService.getLocationById(itemId);
        if (result.success && result.data) {
            Object.assign(location, result.data);
        }

        return { locationToEdit: location };
    }

    // fetches the event to get the synced server data
    // if it wasn't in the store, it tries to load it from api too
    const result = await savedLocationService.getLocationById(itemId);

    if (!result.success || !result.data) {
        error(404, 'Event not found');
    }

    return {
        locationToEdit: result.data,
    };
};
