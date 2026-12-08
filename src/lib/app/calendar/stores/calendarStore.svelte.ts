import type { EventRequest } from '#lib/api/generated/types.gen.ts';
import {
    addMonths,
    endOfDay,
    endOfMonth,
    endOfWeek,
    startOfDay,
    startOfMonth,
    startOfWeek,
} from 'date-fns';
import { calendarService } from '../services/calendar.service';
import type { CalendarModel, EventModel } from '../types/EventModels.types';
import { api } from '#lib/api/api.ts';
import type { ServiceResult } from '#lib/shared/types/Forms.types.ts';
import { googleAuthService } from '#lib/shared/services/google-auth.service.ts';
import { userStore } from '#lib/shared/stores/userStore.svelte.ts';

class CalendarStore {
    #calendars = $state<CalendarModel[]>([]);
    #cachedEvents = $state<EventModel[]>([]);
    #isSyncing = $state(false);

    #visibleCalendarIds = $derived(
        new Set(
            this.#calendars
                .filter((calendar) => calendar.isEnabled && calendar.isVisible)
                .map((calendar) => calendar.id)
        )
    );

    #visibleEvents = $derived.by<EventModel[]>(() => {
        return this.#cachedEvents.filter((event) =>
            this.#visibleCalendarIds.has(event.calendarId)
        );
    });

    // Saved the loaded calendarId + it's ranges
    #loadedRanges = new Map<string, { start: number; end: number }[]>();
    // Ranges which are currently loading
    #loadingRanges = new Set<string>();

    public get isSyncing() {
        return this.#isSyncing;
    }

    public get visibleEvents() {
        return this.#visibleEvents;
    }

    public get calendars() {
        return this.#calendars;
    }

    // CRUD Operations Events
    public async createEvent(request: EventRequest) {
        const result = await calendarService.createNewEvent(request);
        if (result.success) {
            this.#cachedEvents = [...this.#cachedEvents, result.data];
            this.sync();
        }
        return result;
    }

    public async editEvent(event: EventModel, request: EventRequest) {
        const result = await calendarService.editEvent(event.id, request);

        if (result.success) {
            this.#cachedEvents = this.#cachedEvents.filter(
                (cachedEvent) =>
                    cachedEvent.id !== event.id ||
                    cachedEvent.calendarId !== event.calendarId
            );

            this.#cachedEvents = [...this.#cachedEvents, result.data];

            this.#loadedRanges.delete(event.calendarId);
            this.sync();
        }

        return result;
    }

    public async deleteEvent(id: string) {
        const result = await calendarService.deleteEvent(id);
        if (result.success) {
            this.#cachedEvents = this.#cachedEvents.filter((event) => event.id !== id);
            this.sync();
        }
        return result;
    }

    // CRUD Operations Calendar

    public async toggleCalendarSync(calendarId: string, viewingDate = new Date()) {
        const calendar = this.#calendars.find((calendar) => calendar.id === calendarId);
        if (!calendar) return false;

        const result = await calendarService.toggleCalendarSync(
            calendarId,
            calendar.isEnabled ? 'DISABLED' : 'BIDIRECTIONAL'
        );

        if (!result.success) return true;

        if (result.success) {
            this.#calendars = this.#calendars.map((calendar) =>
                calendar.id === calendarId
                    ? { ...calendar, isEnabled: !calendar.isEnabled }
                    : calendar
            );
        }

        await this.sync(viewingDate);
    }

    // Calendar Linking

    public async linkGoogle(viewingDate = new Date()): Promise<ServiceResult<null>> {
        const result = await googleAuthService.linkGoogleCalendar();

        if (result.success) {
            // Re-Load user linked status
            await userStore.init();
            await this.sync(viewingDate);
            return { success: true, data: null };
        } else {
            return { success: false, message: 'Something went wrong. Try again...' };
        }
    }

    public async unlinkGoogle(viewingDate = new Date()) {
        const result = await calendarService.unlinkGoogleCalendar();

        if (result.success) {
            // Re-Load user linked status
            await userStore.init();
            await this.sync(viewingDate);

            return { success: true, data: null };
        } else {
            return { success: false, message: 'Something went wrong. Try again...' };
        }
    }

    // Other

    public async calendarVisibilityChanged(
        calendarId: string,
        viewingDate: Date = new Date()
    ) {
        const calendar = this.#calendars.find((calendar) => calendar.id === calendarId);

        // Can't change visibility if it's not enabled
        if (!calendar || !calendar.isEnabled) return;

        calendar.isVisible = !calendar.isVisible;

        if (calendar.isVisible) {
            // Trigger load if the calendar just got visible for the current view dates
            this.loadRangeForDate(viewingDate);
        }
    }

    // Internal Calendar Operations

    private async updateAllCalendars() {
        const result = await calendarService.getAllCalendars();

        if (result.success) {
            const previousCalendars = new Map(
                this.#calendars.map((calendar) => [calendar.id, calendar])
            );

            this.#calendars = result.data.map((calendar) => {
                const previousCalendar = previousCalendars.get(calendar.id);

                return {
                    ...calendar,
                    // If it isEnabled nad a prev. calendar exists, use the prev. visible state, else false
                    // // Update later with userSettings
                    isVisible: calendar.isEnabled
                        ? (previousCalendar?.isVisible ?? calendar.isVisible)
                        : false,
                };
            });

            return true;
        }
        return false;
    }

    // Caching

    /**
     * Loads a range of +/- 2 months around the given date
     */
    private async loadRangeForDate(date: Date) {
        let range = {
            start: startOfWeek(addMonths(startOfMonth(date), -2)).getTime(),
            end: endOfWeek(addMonths(endOfMonth(date), 2)).getTime(),
        };
        console.log('Hi');
        // Checks if a range for a calendar was already loaded
        // If yes, don't add it
        const calendarIdsToLoad = [...this.#visibleCalendarIds].filter((calendarId) => {
            return (
                !this.isRangeCached(calendarId, range.start, range.end) &&
                !this.#loadingRanges.has(
                    loadRangesKey(calendarId, range.start, range.end)
                )
            );
        });

        if (calendarIdsToLoad.length === 0) return;

        // Add loading keys so we don't spam the same requests while loading
        const loadingKeys = calendarIdsToLoad.map((id) =>
            loadRangesKey(id, range.start, range.end)
        );
        loadingKeys.forEach((key) => this.#loadingRanges.add(key));

        const result = await calendarService.getEventsByRange(
            new Date(range.start),
            new Date(range.end),
            calendarIdsToLoad
        );

        if (!result.success) {
            // Delete loading keys after loaded
            loadingKeys.forEach((key) => this.#loadingRanges.delete(key));
            return;
        }

        // Add top loaded ranges
        calendarIdsToLoad.forEach((calendarId) => {
            this.#loadedRanges.set(calendarId, [
                ...(this.#loadedRanges.get(calendarId) ?? []),
                range,
            ]);
        });

        // Add events to cache
        this.addLoadedEvents(result.data);

        // Delete loading keys after loaded
        loadingKeys.forEach((key) => this.#loadingRanges.delete(key));
    }

    private isRangeCached(calendarId: string, start: number, end: number) {
        return (this.#loadedRanges.get(calendarId) ?? []).some(
            (loaded) => loaded.start <= start && loaded.end >= end
        );
    }

    // Keys each event, adds the new events into the cache and updates changed events
    private addLoadedEvents(events: EventModel[]) {
        const eventsByKey = new Map();

        for (const event of this.#cachedEvents) {
            eventsByKey.set(eventKey(event), event);
        }

        // Overwritte event if it already exists
        for (const event of events) {
            eventsByKey.set(eventKey(event), event);
        }

        this.#cachedEvents = Array.from(eventsByKey.values());
    }

    // Misc

    public getItemById(eventId: string) {
        return this.#cachedEvents.find((event) => event.id === eventId);
    }

    public getItemsForDayOf(date: Date) {
        void this.loadRangeForDate(date);
        return this.visibleEvents.filter((item) =>
            overlapsRange(item, startOfDay(date), endOfDay(date))
        );
    }

    public getItemsForWeekOf(date: Date) {
        void this.loadRangeForDate(date);
        return this.visibleEvents.filter((item) =>
            overlapsRange(item, startOfWeek(date), endOfWeek(date))
        );
    }

    public getItemsForMonthOf(date: Date) {
        void this.loadRangeForDate(date);
        return this.visibleEvents.filter((item) =>
            overlapsRange(
                item,
                startOfWeek(startOfMonth(date)),
                endOfWeek(endOfMonth(date))
            )
        );
    }

    public async sync(currentViewedDate: Date = new Date()) {
        this.#isSyncing = true;

        // Clear loaded ranges
        this.#loadedRanges.clear();

        await api.calendar.sync();
        await this.updateAllCalendars();
        await this.loadRangeForDate(currentViewedDate);

        this.#isSyncing = false;
    }

    // Init
    public async init() {
        await this.sync();
    }
}

export const calendarStore = new CalendarStore();

// Helpers

/**
 * Make a special key, because in the current backend some events might have the same eventId
 */
const eventKey = (event: EventModel) =>
    `${event.calendarId}_${event.id}_${event.startDate.toString()}`;

const loadRangesKey = (id: string, start: number, end: number) => {
    return `${id}_${start}_${end}`;
};

const overlapsRange = (item: EventModel, rangeStart: Date, rangeEnd: Date) => {
    if (!item.startDate || !item.endDate) return false;
    return new Date(item.startDate) < rangeEnd && new Date(item.endDate) > rangeStart;
};
