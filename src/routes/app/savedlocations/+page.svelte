<script lang="ts">
    import { Button, Dialog, Menu } from '#lib';
    import { savedLocationStore } from '#lib/app/savedlocations/stores/savedLocation.svelte.ts';
    import { getContrastColor, isStringEmpty } from '#lib/shared/utils/MiscUtils.ts';
    import { navigationUtils } from '#lib/shared/utils/Navigation.ts';
    import { goto } from '$app/navigation';
    import { Ellipsis, House, MapPin, Plus } from '@lucide/svelte';

    // Sort by isHome
    const locations = $derived(
        [...savedLocationStore.savedLocations].sort(
            (a, b) => Number(b.isHome) - Number(a.isHome)
        )
    );

    let locationToDeleteId = $state<string | null>(null);
    let isDeletePending = $state(false);
    let isDeleteConfirmDialogOpen = $state(false);
    let deleteError = $state('');

    const openDeleteDialog = (id: string) => {
        locationToDeleteId = id;
        deleteError = '';
        isDeleteConfirmDialogOpen = true;
    };

    const handleDeleteConfirm = async () => {
        if (!locationToDeleteId) return;
        isDeletePending = true;
        deleteError = '';
        const result = await savedLocationStore.deleteLocation(locationToDeleteId);
        isDeletePending = false;

        if (!result.success) {
            deleteError = result.message;
            return;
        }
        isDeleteConfirmDialogOpen = false;
        locationToDeleteId = null;
    };
</script>

<div class="h-full overflow-y-auto bg-bg-primary" data-page-bg="primary">
    <div
        class="sticky top-0 z-10 flex items-start justify-between gap-4 bg-bg-primary px-6 pt-6 pb-4"
    >
        <div class="flex flex-col">
            <h1 class="text-2xl font-bold tracking-tight">Saved locations</h1>
            <p class="text-sm text-muted-foreground">
                {#if locations.length === 0}
                    Your favorite places, always one tap away.
                {:else}
                    {locations.length}
                    {locations.length === 1 ? 'place' : 'places'} saved
                {/if}
            </p>
        </div>
        {#if locations.length > 0}
            <Button.Root
                size="sm"
                onclick={() =>
                    navigationUtils.gotoWithReturn('/app/savedlocations/create')}
            >
                <Plus />
                Add
            </Button.Root>
        {/if}
    </div>

    <div class="flex flex-col gap-3 px-6 pb-6">
        {#each locations as location (location.id)}
            <div
                class="flex items-center justify-between gap-2 rounded-lg border border-border p-4"
            >
                <div class="flex min-w-0 items-center gap-3">
                    <div
                        class="flex size-10 shrink-0 items-center justify-center rounded-full"
                        style:background-color={location.color}
                    >
                        {#if location.isHome}
                            <House style="color: {getContrastColor(location.color)}" />
                        {:else}
                            <MapPin style="color: {getContrastColor(location.color)}" />
                        {/if}
                    </div>
                    <div class="min-w-0">
                        <p class="truncate font-medium">{location.name}</p>
                        <p class="truncate text-sm text-muted-foreground">
                            {isStringEmpty(location.description)
                                ? 'No description'
                                : location.description}
                        </p>
                    </div>
                </div>
                <Menu.Root>
                    <Menu.BaseTrigger>
                        {#snippet child({ props })}
                            <Button.Root
                                {...props}
                                variant="ghost"
                                iconOnly
                                aria-label="Actions for {location.name}"
                            >
                                <Ellipsis />
                            </Button.Root>
                        {/snippet}
                    </Menu.BaseTrigger>
                    <Menu.Content>
                        <Menu.Item
                            onclick={() =>
                                navigationUtils.gotoWithReturn(
                                    '/app/savedlocations/edit?id=' + location.id
                                )}>Edit</Menu.Item
                        >
                        <Menu.Item
                            class="text-destructive"
                            onclick={() => openDeleteDialog(location.id)}
                            >Delete</Menu.Item
                        >
                    </Menu.Content>
                </Menu.Root>
            </div>
        {:else}
            <div class="flex flex-col items-center gap-1 py-16 text-center">
                <div
                    class="mb-2 flex size-12 items-center justify-center rounded-full bg-muted"
                >
                    <MapPin class="text-muted-foreground" />
                </div>
                <h3 class="font-semibold">No saved places yet</h3>
                <p class="max-w-xs text-sm text-muted-foreground">
                    Keep your favorite destinations close by. Add your first location to
                    get started.
                </p>
                <Button.Root
                    class="mt-4"
                    onclick={() =>
                        navigationUtils.gotoWithReturn('/app/savedlocations/create')}
                >
                    <Plus />
                    Add first location
                </Button.Root>
            </div>
        {/each}
    </div>
</div>

<Dialog.Root bind:isOpen={isDeleteConfirmDialogOpen}>
    <Dialog.Overlay></Dialog.Overlay>
    <Dialog.Content>
        <Dialog.Title>Delete location</Dialog.Title>
        <Dialog.Description>This action cannot be undone.</Dialog.Description>
        {#if deleteError}
            <p class="mt-2 text-sm text-destructive" role="alert">{deleteError}</p>
        {/if}
        <div class="mt-2 flex justify-end gap-2">
            <Dialog.Trigger>
                {#snippet child({ props })}
                    <Button.Root variant="outline" disabled={isDeletePending} {...props}
                        >Cancel</Button.Root
                    >
                {/snippet}
            </Dialog.Trigger>
            <Button.Root
                variant="destructive"
                isLoading={isDeletePending}
                onclick={handleDeleteConfirm}>Delete</Button.Root
            >
        </div>
    </Dialog.Content>
</Dialog.Root>
