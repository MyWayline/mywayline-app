import { api } from '#lib/api/api.ts';
import type {
    CalendarResponse,
    EventRequest,
    EventResponse,
} from '#lib/api/generated/types.gen.ts';

import type { ServiceResult } from '#lib/shared/types/Forms.types.ts';
import type { CalendarModel, EventModel } from '../types/EventModels.types';

export const calendarService = {
    // Event Operation

    async getEventById(id: string): Promise<ServiceResult<EventModel>> {
        const result = await api.calendar.getEventById({ path: { eventId: id } });

        if (result.success) {
            return {
                success: true,
                data: mapEvents(result.data),
            };
        } else {
            return { success: false, message: result.error.message };
        }
    },
    async getEventsByRange(
        startDate: Date,
        endDate: Date,
        calendarIds: string[]
    ): Promise<ServiceResult<EventModel[]>> {
        const result = await api.calendar.getAllEvents({
            query: {
                startTime: startDate.toISOString(),
                endTime: endDate.toISOString(),
                originCalendarIds: calendarIds,
            },
        });

        if (result.success) {
            return {
                success: true,
                data: result.data.map(mapEvents),
            };
        } else {
            return { success: false, message: result.error.message };
        }
    },
    async createNewEvent(request: EventRequest): Promise<ServiceResult<EventModel>> {
        const result = await api.calendar.createEvent({ body: request });

        if (result.success) {
            return {
                success: true,
                data: mapEvents(result.data),
            };
        } else {
            return { success: false, message: result.error.message };
        }
    },
    async editEvent(
        id: string,
        request: EventRequest
    ): Promise<ServiceResult<EventModel>> {
        const result = await api.calendar.updateEvent({
            path: { eventId: id },
            body: request,
        });

        if (result.success) {
            return {
                success: true,
                data: mapEvents(result.data),
            };
        } else {
            return { success: false, message: result.error.message };
        }
    },
    async deleteEvent(id: string): Promise<ServiceResult<null>> {
        const result = await api.calendar.deleteEvent({ path: { eventId: id } });

        if (result.success) {
            return result;
        } else {
            return {
                success: false,
                message: result.error.message,
            };
        }
    },

    // Calendar Operations

    async getAllCalendars(): Promise<ServiceResult<CalendarModel[]>> {
        const result = await api.calendar.getCalendars();
        if (result.success) {
            return {
                success: true,
                data: result.data.map(mapCalendars),
            };
        } else {
            return {
                success: false,
                message: result.error.message,
            };
        }
    },

    async toggleCalendarSync(
        id: string,
        direction: 'BIDIRECTIONAL' | 'DISABLED'
    ): Promise<ServiceResult<null>> {
        const result = await api.calendar.updateSyncDirection({
            path: { calendarId: id },
            body: { syncDirection: direction },
        });

        if (result.success) {
            return result;
        } else {
            return {
                success: false,
                message: result.error.message,
            };
        }
    },

    async unlinkGoogleCalendar(): Promise<ServiceResult<null>> {
        const result = await api.calendar.unlinkSyncedAccount({
            path: { provider: 'GOOGLE' },
        });

        if (result.success) {
            return result;
        } else {
            return {
                success: false,
                message: result.error.message,
            };
        }
    },
};

const mapEvents = (object: EventResponse): EventModel => {
    return {
        id: object.id,
        calendarId: object.originCalendarId,
        title: object.title,
        description: object.description,
        color: object.color ?? '#000',
        isAllDay: object.isAllDay ?? false,
        startDate: new Date(object.startTime),
        endDate: new Date(object.endTime),
        recurrenceRule: object.recurrenceRule,
    };
};

const mapCalendars = (object: CalendarResponse): CalendarModel => {
    console.log(object);
    return {
        id: object.id,
        name: object.name,
        color: object.color,
        isEnabled: object.syncDetails
            ? object.syncDirection !== 'DISABLED' ||
              object.syncDetails.provider === 'LOCAL'
            : true,
        isVisible: true,
        isGoogleCalendar: !object.internalCalendar,
    };
};
