<script lang="ts">
    import { Button } from '#lib';
    import * as FlowForm from '#lib/shared/components/FlowForm/index.ts';
    import { EventForm } from '#lib/app/calendar/forms/models/EventForm.ts';
    import { type PageData } from './$types';
    import { isValidHexColor } from '#lib/shared/utils/MiscUtils.ts';
    import { calendarStore } from '#lib/app/calendar/stores/calendarStore.svelte.ts';
    import { navigationUtils } from '#lib/shared/utils/Navigation.ts';

    let { data }: { data: PageData } = $props();

    const event = $derived(data.eventToEdit!);

    let form = new EventForm(
        {
            title: event.title,
            startDate: event.startDate,
            endDate: event.endDate,
            color: isValidHexColor(event.color) ? event.color : '#4285F4',
            isAllDay: event.isAllDay ?? false,
            originCalendarId: event.calendarId,
        },
        event.recurrenceRule
    );

    let submitting = $state(false);
    let submitError = $state('');
    let validationErrors = $derived(Object.values(form.errors).flat());

    const handleSubmit = async () => {
        submitError = '';
        if (form.validate().length > 0) return;

        let formvalues = form.toRequest();

        submitting = true;
        try {
            const result = await calendarStore.editEvent(event, formvalues);

            if (!result.success) {
                submitError = result.message;
                return;
            }

            navigationUtils.return('/app/calendar');
        } catch (error) {
            submitError =
                error instanceof Error ? error.message : 'Unable to update event';
        } finally {
            submitting = false;
        }
    };
</script>

<div class="h-full flex flex-col">
    <FlowForm.Base
        mode="edit"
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
            <Button.Root class="w-full" disabled={submitting} onclick={handleSubmit}>
                {submitting ? 'Saving...' : 'Save location'}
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
</div>
