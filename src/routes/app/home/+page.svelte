<script lang="ts">
    import { calendarStore } from '#lib/app/calendar/stores/calendarStore.svelte.js';
    import { DateFormat, formatDate } from '#lib/shared/utils/DateFormatUtils.js';
    import { onMount } from 'svelte';

    let now = $state(new Date());

    onMount(() => {
        const interval = setInterval(() => {
            now = new Date();
        }, 1000);

        return () => clearInterval(interval);
    });

    let todaysEvents = $derived(calendarStore.getItemsForDayOf(now));
</script>

<div
    data-page-bg="secondary"
    class="flex h-full min-h-0 min-w-0 flex-col overflow-hidden"
>
    <!-- Date header -->
    <div class="shrink-0 p-6">
        <div class="flex flex-col gap-1">
            <p class="text-lg font-medium text-muted-foreground">
                {formatDate(now, DateFormat.WEEKDAY)}
            </p>

            <div class="flex items-center gap-2">
                <div class="flex items-end gap-1">
                    <p class="text-6xl font-bold leading-none">
                        {formatDate(now, DateFormat.DAY_NUMBER)}
                    </p>

                    <span class="mb-2 size-3 rounded-full bg-muted-foreground"></span>

                    <p class="text-6xl font-bold leading-none">
                        {formatDate(now, DateFormat.MONTH_NUMBER)}
                    </p>
                </div>

                <div class="mx-2 mb-1 h-10 w-px rounded-full bg-main-foreground"></div>

                <p class="mb-1 text-3xl font-medium tabular-nums">
                    {formatDate(now, DateFormat.TIME)}
                </p>
            </div>
        </div>
    </div>

    <div
        class="mt-10 flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg bg-bg-primary p-6"
    >
        <div class="mb-5 flex shrink-0 items-center justify-between">
            <p class="text-lg font-semibold">Today's events</p>

            <span class="text-sm text-muted-foreground">
                {todaysEvents.length} events
            </span>
        </div>

        <div class="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
            {#each todaysEvents as event}
                <div
                    class="w-full shrink-0 overflow-hidden rounded-lg border border-border"
                >
                    <div class="flex flex-col gap-2 p-4">
                        <div class="flex items-center gap-2">
                            <div
                                class="size-2.5 shrink-0 rounded-full"
                                style:background-color={event.color}
                            ></div>

                            <p
                                class="text-sm font-medium tabular-nums text-muted-foreground"
                            >
                                {formatDate(event.startDate, DateFormat.TIME)}
                                –
                                {formatDate(event.endDate, DateFormat.TIME)}
                            </p>
                        </div>

                        <p class="text-base font-semibold leading-snug">
                            {event.title}
                        </p>
                    </div>

                    <div class="h-12 bg-bg-secondary"></div>
                </div>
            {:else}
                <div
                    class="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-border px-4 py-10 text-center"
                >
                    <p class="font-medium">Seems like you're free today!</p>
                    <p class="mt-1 text-sm text-muted-foreground">
                        No events scheduled. Enjoy your day.
                    </p>
                </div>
            {/each}
        </div>
    </div>
</div>
