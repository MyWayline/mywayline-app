<script lang="ts">
    import { Button, FlowForm } from '#lib';
    import { SavedLocationForm } from '#lib/app/savedlocations/forms/models/SavedLocationForm.ts';
    import { savedLocationStore } from '#lib/app/savedlocations/stores/savedLocation.svelte.ts';
    import { navigationUtils } from '#lib/shared/utils/Navigation.ts';

    import { type PageData } from './$types';

    let { data }: { data: PageData } = $props();

    const location = $derived(data.locationToEdit!);

    let form = new SavedLocationForm({
        name: location.name,
        description: location.description,
        color: location.color,
        lat: location.lat,
        long: location.lng,
        isHome: location.isHome,
    });

    let submitting = $state(false);
    let submitError = $state('');
    let validationErrors = $derived(Object.values(form.errors).flat());

    const handleSubmit = async () => {
        submitError = '';
        if (form.validate().length > 0) return;

        submitting = true;
        try {
            const result = await savedLocationStore.editLocation(
                location.id,
                form.toRequest()
            );
            if (!result.success) {
                submitError = result.message;
                return;
            }
            navigationUtils.return('/app/savedlocations');
        } catch (error) {
            submitError =
                error instanceof Error ? error.message : 'Unable to edit location';
        } finally {
            submitting = false;
        }
    };
</script>

<div class="h-full flex flex-col bg-bg-primary" data-page-bg="primary">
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
                {submitting ? 'Saving...' : 'Save changes'}
            </Button.Root>
            <Button.Root
                variant="secondary"
                class="w-full"
                disabled={submitting}
                onclick={() => navigationUtils.return('/app/savedlocations')}
            >
                Cancel
            </Button.Root>
        </div>
    </div>
</div>
