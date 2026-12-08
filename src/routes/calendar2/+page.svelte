<script lang="ts">
    import { Button, Tabs } from '#lib';
    import * as FlowForm from '#lib/shared/components/FlowForm/index.ts';
    import { EventForm } from '#lib/app/calendar/forms/models/EventForm.ts';
    import { goto } from '$app/navigation';
    import { calendarDataStore } from '#lib/app/calendar/stores/calendarDataStore.svelte.ts';
    import type { PageData } from './$types';
    import { MapSelectPositionForm } from '#lib/app/map/forms/models/MapSelectPositionForm.ts';
    import { SavedLocationForm } from '#lib/app/savedlocations/forms/models/SavedLocationForm.ts';
    import SavedLocationsMapView from '#lib/app/savedlocations/components/SavedLocationsMapView.svelte';
    import { savedLocationStore } from '#lib/app/savedlocations/stores/savedLocation.svelte.ts';

    let { data }: { data: PageData } = $props();

    let form = new SavedLocationForm();

    let submitting = $state(false);
    let submitError = $state('');
    let validationErrors = $derived(Object.values(form.errors).flat());

    const handleSubmit = async () => {
        submitError = '';
        if (form.validate().length > 0) return;

        submitting = true;
        try {
            const result = await savedLocationStore.createNewLocation(form.toRequest());
            // if (!result.success) {
            //     submitError = result.error.message;
            //     return;
            // }
            //await goto('/app/calendar');
        } catch (error) {
            submitError =
                error instanceof Error ? error.message : 'Unable to create event';
        } finally {
            submitting = false;
        }
    };
</script>

<div class="h-full w-full flex flex-col">
    <FlowForm.Base mode="create" values={form.values} screens={form.screens} />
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
                {submitting ? 'Creating…' : 'Create event'}
            </Button.Root>
            <Button.Root
                variant="secondary"
                class="w-full"
                disabled={submitting}
                onclick={() => goto('/app/calendar')}
            >
                Cancel
            </Button.Root>
        </div>
    </div>
</div>
<SavedLocationsMapView />
