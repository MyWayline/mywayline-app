<script lang="ts">
    import { Button, Tabs } from '#lib';
    import * as FlowForm from '#lib/shared/components/FlowForm/index.ts';
    import { EventForm } from '#lib/app/calendar/forms/models/EventForm.ts';
    import type { PageData } from './$types';
    import { calendarStore } from '#lib/app/calendar/stores/calendarStore.svelte.ts';
    import { navigationUtils } from '#lib/shared/utils/Navigation.ts';

    let { data }: { data: PageData } = $props();

    const selectedCalendar = calendarStore.calendars.find(
        (calendar) => calendar.isVisible
    );

    const parseDate = (value: string | null): Date | undefined => {
        if (!value) return undefined;

        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? undefined : date;
    };

    let form = new EventForm({
        originCalendarId: selectedCalendar?.id ?? '',
        startDate: parseDate(data.startTime),
        endDate: parseDate(data.endTime),
        color: selectedCalendar?.color ?? '#4285F4',
    });

    let submitting = $state(false);
    let submitError = $state('');
    let validationErrors = $derived(Object.values(form.errors).flat());

    const handleSubmit = async () => {
        submitError = '';
        if (form.validate().length > 0) return;

        let formvalues = form.toRequest();
        submitting = true;
        try {
            const result = await calendarStore.createEvent(formvalues);
            if (!result.success) {
                submitError = result.message;
                return;
            }

            navigationUtils.finishAndReturnWithCreated('/app/calendar', result.data.id);
        } catch (error) {
            submitError =
                error instanceof Error ? error.message : 'Unable to create event';
        } finally {
            submitting = false;
        }
    };
</script>

<div class="h-full flex flex-col">
    <Tabs.Root value="event" class="flex h-full min-h-0 flex-col">
        <Tabs.List variant="secondary" class="mx-8 my-4 bg-bg-primary">
            <Tabs.Trigger variant="secondary" value="event">Event</Tabs.Trigger>
            <Tabs.Trigger variant="secondary" value="task" disabled>Task</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content
            value="event"
            class="bg-bg-primary rounded-t-[3rem] h-full min-h-0 flex flex-col overflow-hidden"
        >
            <FlowForm.Base
                mode="create"
                values={form.values}
                screens={form.screens}
                slideClass="p-6"
            />

            <div class="flex shrink-0 flex-col gap-3 p-6 pt-3">
                {#if submitError || validationErrors.length > 0}
                    <div class="text-sm text-destructive" role="alert">
                        {#if submitError}
                            <p>{submitError}</p>
                        {/if}
                        {#each validationErrors as error (error)}
                            <p>{error}</p>
                        {/each}
                    </div>
                {/if}
                <div class="flex gap-2">
                    <Button.Root
                        class="w-full"
                        disabled={submitting}
                        onclick={handleSubmit}
                    >
                        {submitting ? 'Creating...' : 'Create event'}
                    </Button.Root>
                    <Button.Root
                        variant="secondary"
                        class="w-full"
                        disabled={submitting}
                        onclick={() => navigationUtils.return('/app/calendar')}
                    >
                        Cancel
                    </Button.Root>
                </div>
            </div>
        </Tabs.Content>
        <Tabs.Content value="task"></Tabs.Content>
    </Tabs.Root>
</div>
