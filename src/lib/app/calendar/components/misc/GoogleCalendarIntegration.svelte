<script lang="ts">
    import { Button } from '#lib';
    import { CalendarPlus, Check, ChevronRight, Unlink } from '@lucide/svelte';
    import GoogleIcon from '#lib/shared/icons/GoogleIcon.svelte';
    import { userStore } from '#lib/shared/stores/userStore.svelte.ts';
    import { getCalendarContext } from '../../calendarContext.svelte';
    import { calendarStore } from '../../stores/calendarStore.svelte';

    let calendarContext = getCalendarContext();
    let isConfirming = $state(false);
    let isPending = $state(false);
    let error = $state('');

    const link = async () => {
        isPending = true;
        const result = await calendarStore.linkGoogle(calendarContext.viewingDate);

        if (!result.success) {
            error = result.message ?? 'Something went wrong. Please try again.';
        }
        isPending = false;
    };

    const unlink = async () => {
        isPending = true;
        const result = await calendarStore.unlinkGoogle(calendarContext.viewingDate);
        if (!result.success) {
            error = result.message ?? 'Something went wrong. Please try again.';
        }
        isPending = false;
        isConfirming = false;
    };
</script>

{#if !userStore.userData?.isGoogleLinked}
    <Button.Root
        type="button"
        variant="ghost"
        class="w-full justify-start gap-2"
        disabled={isPending}
        onclick={link}
    >
        <CalendarPlus size={20} />
        <span>Connect Google Calendar</span>
        <ChevronRight size={20} class="ml-auto text-muted-foreground" />
    </Button.Root>
{:else}
    <div class="flex items-center gap-2 px-3 py-2 text-sm h-9">
        <GoogleIcon size={20} />
        <span class="text-muted-foreground">Google Calendar</span>
        {#if !isConfirming}
            <Button.Root
                type="button"
                variant="ghost"
                size="sm"
                class="ml-auto"
                onclick={() => (isConfirming = true)}
            >
                <Unlink size={16} />
                <span>Unlink</span>
            </Button.Root>
        {/if}
    </div>

    {#if isConfirming}
        <div class="flex flex-col gap-2 px-3">
            <p class="text-sm text-muted-foreground">
                Unlink Google Calendar? The synced calendars will disappear and the synced
                events will be deleted.
            </p>
            <div class="flex justify-end gap-2">
                <Button.Root
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isPending}
                    onclick={() => (isConfirming = false)}
                >
                    Cancel
                </Button.Root>
                <Button.Root
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={isPending}
                    onclick={unlink}
                >
                    {isPending ? 'Unlinking...' : 'Unlink'}
                </Button.Root>
            </div>
        </div>
    {/if}
{/if}

{#if error}
    <p role="alert" class="px-3 text-sm text-destructive">{error}</p>
{/if}
