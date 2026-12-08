export type EventModel = {
    id: string;
    calendarId: string;
    title: string;
    description: string;
    startDate: Date;
    endDate: Date;
    isAllDay: boolean;
    color: string;
    recurrenceRule: string | undefined;
};

export type CalendarModel = {
    id: string;
    name: string;
    color: string;
    isGoogleCalendar: boolean;
    isEnabled: boolean;
    isVisible: boolean;
};
