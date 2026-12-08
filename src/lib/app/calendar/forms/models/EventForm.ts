import z from 'zod';
import EventScreen from '#lib/app/calendar/forms/EventScreen.svelte';
import { RecurrenceForm } from './RecurrenceForm';
import { FlowForm } from '#lib';
import type { EventRequest, EventResponse } from '#lib/api/generated/types.gen.ts';
import { recurrenceRuleToFormValues } from './RecurrenceForm';

export const eventSchema = z
    .object({
        title: z.string().trim().min(1, 'Enter a title'),
        startDate: z.date({
            error: 'Choose a start date',
        }),
        endDate: z.date({
            error: 'Choose an end date',
        }),
        color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Choose a valid color'),
        isAllDay: z.boolean(),
        originCalendarId: z.string().trim().min(1, 'Choose a calendar'),
    })
    .refine(({ startDate, endDate }) => endDate >= startDate, {
        message: 'End date must be after the start date',
        path: ['endDate'],
    });

type EventValues = z.infer<typeof eventSchema>;

const API_FREQUENCIES = {
    daily: 'DAILY',
    weekly: 'WEEKLY',
    monthly: 'MONTHLY',
    yearly: 'YEARLY',
} as const;

const API_WEEKDAYS = [
    'SUNDAY',
    'MONDAY',
    'TUESDAY',
    'WEDNESDAY',
    'THURSDAY',
    'FRIDAY',
    'SATURDAY',
] as const;

export class EventForm extends FlowForm.FormBase<typeof eventSchema, [RecurrenceForm]> {
    protected defaults(): EventValues {
        return {
            title: '',
            startDate: new Date(),
            endDate: new Date(Date.now() + 60 * 60 * 1000),
            color: '#4285F4',
            isAllDay: false,
            originCalendarId: '',
        };
    }

    public constructor(
        defaultValues?: Partial<FlowForm.FormValues<EventForm>>,
        recurrenceRule?: EventResponse['recurrenceRule']
    ) {
        super(eventSchema, defaultValues);
        this.addScreen('main', FlowForm.createFlowScreen(EventScreen));
        this.addForm(
            'recurrence',
            new RecurrenceForm({
                ...recurrenceRuleToFormValues(recurrenceRule),
                ...defaultValues,
            })
        );
    }

    public toRequest(): EventRequest {
        const recurrenceRule =
            this.values.frequency === 'none'
                ? undefined
                : {
                      freq: API_FREQUENCIES[this.values.frequency],
                      interval:
                          this.values.frequency === 'weekly'
                              ? Number(this.values.weekNumber)
                              : 1,
                      ...(this.values.frequency === 'weekly' &&
                      this.values.weekDays.length > 0
                          ? {
                                byDay: this.values.weekDays.flatMap((day) => {
                                    const weekday = API_WEEKDAYS[Number(day)];
                                    return weekday ? [weekday] : [];
                                }),
                            }
                          : {}),
                      ...(this.values.ending === 'count'
                          ? { count: Number(this.values.count) }
                          : {}),
                      ...(this.values.ending === 'date'
                          ? this.values.untilDate
                              ? { until: this.values.untilDate.toISOString() }
                              : {}
                          : {}),
                  };

        return {
            originCalendarId: this.values.originCalendarId.trim(),
            title: this.values.title.trim(),
            description: '',
            startTime: this.values.startDate.toISOString(),
            endTime: this.values.endDate.toISOString(),
            isAllDay: this.values.isAllDay,
            color: this.values.color,
            ...(recurrenceRule ? { recurrenceRule } : {}),
        };
    }
}
