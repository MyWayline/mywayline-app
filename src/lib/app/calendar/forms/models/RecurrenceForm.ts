import { FlowForm } from '#lib';
import RecurrenceScreen from '#lib/app/calendar/forms/RecurrenceScreen.svelte';
import z from 'zod';
import { Frequency, RRule } from 'rrule';

export const recurrenceSchema = z
    .object({
        frequency: z.enum(['daily', 'weekly', 'monthly', 'yearly', 'none']),
        weekDays: z.array(z.enum(['0', '1', '2', '3', '4', '5', '6'])),
        weekNumber: z.string().regex(/^[1-9]$/),
        ending: z.enum(['never', 'date', 'count']),
        untilDate: z.date().nullable(),
        count: z
            .string()
            .regex(/^[1-9]\d*$/)
            .nullable(),
    })
    .superRefine((values, context) => {
        if (values.frequency === 'none') return;

        if (values.ending === 'date' && values.untilDate === null) {
            context.addIssue({
                code: 'custom',
                message: 'Choose when this event should stop repeating',
                path: ['untilDate'],
            });
        }

        if (values.ending === 'count' && values.count === null) {
            context.addIssue({
                code: 'custom',
                message: 'Enter the number of occurrences',
                path: ['count'],
            });
        }
    });

type RecurrenceValues = z.infer<typeof recurrenceSchema>;

export const recurrenceRuleToFormValues = (
    recurrenceRule?: string | null
): Partial<RecurrenceValues> => {
    if (!recurrenceRule) return {};

    const rule = RRule.fromString(recurrenceRule.replace(/^RRULE:/i, ''));
    const options = rule.options;
    const frequency: RecurrenceValues['frequency'] =
        options.freq === Frequency.DAILY
            ? 'daily'
            : options.freq === Frequency.WEEKLY
              ? 'weekly'
              : options.freq === Frequency.MONTHLY
                ? 'monthly'
                : 'yearly';
    const weekdayIndices = options.byweekday ?? [];
    const weekDays: RecurrenceValues['weekDays'] = weekdayIndices.map((weekday) => {
        const rruleDay = typeof weekday === 'number' ? weekday : weekday;

        return ((rruleDay + 1) % 7).toString() as RecurrenceValues['weekDays'][number];
    });

    return {
        frequency,
        weekNumber: (options.interval ?? 1).toString(),
        weekDays,
        ending: options.count != null ? 'count' : options.until ? 'date' : 'never',
        count: options.count?.toString() ?? '2',
        untilDate: options.until ?? new Date(),
    };
};

export class RecurrenceForm extends FlowForm.FormBase<typeof recurrenceSchema> {
    protected defaults(): RecurrenceValues {
        return recurrenceSchema.parse({
            frequency: 'none',
            weekDays: [new Date().getDay().toString()],
            weekNumber: '1',
            ending: 'never',
            untilDate: new Date(),
            count: '2',
        });
    }

    public constructor(defaultValues?: Partial<RecurrenceValues>) {
        super(recurrenceSchema, defaultValues);
        this.addScreen('main', FlowForm.createFlowScreen(RecurrenceScreen));
    }
}
