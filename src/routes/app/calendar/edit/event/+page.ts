import { api } from '#lib/api/api.ts';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { calendarStore } from '#lib/app/calendar/stores/calendarStore.svelte.ts';
import { calendarService } from '#lib/app/calendar/services/calendar.service.ts';

export const load: PageLoad = async ({ url }) => {
    const itemId = url.searchParams.get('id');

    if (!itemId) {
        error(400, 'An event ID is required to edit an event');
    }

    const eventToEdit = calendarStore.getItemById(itemId);

    // Event is already availabl - return immediately and then fetch the live data from api
    if (eventToEdit) {
        const result = await calendarService.getEventById(itemId);
        if (result.success && result.data) {
            Object.assign(eventToEdit, result.data);
        }

        return { eventToEdit };
    }

    // fetches the event to get the synced server data
    // if it wasn't in the store, it tries to load it from api too
    const result = await calendarService.getEventById(itemId);

    if (!result.success || !result.data) {
        error(404, 'Event not found');
    }

    return {
        eventToEdit: result.data,
    };
};
