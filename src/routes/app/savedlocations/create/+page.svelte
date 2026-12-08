<script lang="ts">
    import { Button, FlowForm } from '#lib';
    import { SavedLocationForm } from '#lib/app/savedlocations/forms/models/SavedLocationForm.ts';
    import { savedLocationStore } from '#lib/app/savedlocations/stores/savedLocation.svelte.ts';
    import { navigationUtils } from '#lib/shared/utils/Navigation.ts';
    import { goto } from '$app/navigation';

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
            if (!result.success) {
                submitError = result.message;
                return;
            }
            navigationUtils.finishAndReturnWithCreated(
                '/app/savedlocations',
                result.data.id
            );
        } catch (error) {
            submitError =
                error instanceof Error ? error.message : 'Unable to create location';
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
                {submitting ? 'Creating...' : 'Create'}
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
