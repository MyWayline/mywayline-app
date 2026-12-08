<script lang="ts">
    import { Button, Checkbox, ToggleGroup } from '#lib';
    import { getDate } from 'date-fns';
    import {
        Calendar,
        CalendarDays,
        CalendarRange,
        ChevronDown,
        Funnel,
        Menu,
        RefreshCw,
    } from '@lucide/svelte';
    import { formatMonthYearIfNotCurrentYear } from '#lib/shared/utils/DateFormatUtils.ts';
    import { getCalendarContext } from '../calendarContext.svelte';
    import NormalBottomSheet from '#lib/shared/components/BottomSheet/NormalBottomSheet.svelte';
    import { userSettingsStore } from '#lib/shared/stores/userSettingStore.svelte.ts';
    import { UserCalendarMode } from '#lib/shared/types/UserSettings.types.ts';
    import DateSelector from '#lib/shared/components/inputs/DateSelector.svelte';
    import LeftFloatingSheet from '#lib/shared/components/BottomSheet/LeftFloatingSheet.svelte';
    import GoogleCalendarIntegration from './misc/GoogleCalendarIntegration.svelte';
    import { calendarStore } from '../stores/calendarStore.svelte';

    let calendarContext = getCalendarContext();

    let isSelectSheetOpen = $state(false);
    let isSideSheetOpen = $state(false);
    let isCalendarSelectionSheetOpen = $state(false);

    const ondateselect = (selectedDate: Date) => {
        isSelectSheetOpen = false;
        calendarContext.setViewingDate(selectedDate);
    };
</script>

<div class="flex items-center justify-between px-2 h-12.5">
    <div class="flex flex-1 justify-start">
        <Button.Root
            variant="ghost"
            iconOnly
            aria-haspopup="dialog"
            onclick={() => (isSideSheetOpen = !isSideSheetOpen)}
        >
            <Menu size={20} />
        </Button.Root>
    </div>
    <Button.Root
        variant="ghost"
        aria-haspopup="dialog"
        class="flex gap-2 flex-1"
        onclick={() => (isSelectSheetOpen = !isSelectSheetOpen)}
    >
        <span class="text-lg whitespace-nowrap"
            >{formatMonthYearIfNotCurrentYear(calendarContext.viewingDate)}</span
        >
        <ChevronDown size={20} class="text-muted-foreground" />
    </Button.Root>

    <div class="flex items-center gap-1 flex-1 justify-end">
        <Button.Root
            variant="ghost"
            iconOnly
            aria-label="refresh"
            disabled={calendarStore.isSyncing}
            onclick={() => calendarStore.sync(calendarContext.viewingDate)}
        >
            <RefreshCw
                size={24}
                strokeWidth={1.5}
                class={[
                    'text-muted-foreground',
                    calendarStore.isSyncing && 'animate-spin',
                ]}
            />
        </Button.Root>
        <Button.Root
            variant="ghost"
            iconOnly
            aria-label="Heute"
            onclick={() => calendarContext.setViewingDate(new Date())}
        >
            <div
                class="border-[1.5px] border-muted-foreground h-6 w-6 rounded-sm grid place-content-center"
            >
                <p class="text-xs">{getDate(new Date())}</p>
            </div>
        </Button.Root>
        <Button.Root
            variant="ghost"
            iconOnly
            aria-label="Filter"
            onclick={() => (isCalendarSelectionSheetOpen = !isCalendarSelectionSheetOpen)}
        >
            <Funnel size={24} class="text-muted-foreground" />
        </Button.Root>
    </div>
</div>

<NormalBottomSheet bind:isOpen={isCalendarSelectionSheetOpen} maxHeight={500}>
    <div class="flex flex-col p-4 gap-4">
        <div class="flex flex-col gap-1">
            <h2 class="text-lg font-semibold">Calendars</h2>
            <p class="text-sm text-muted-foreground">
                Manage your calendars and synchronization
            </p>
        </div>

        <div class="flex flex-col gap-1">
            {#each calendarStore.calendars as calendar (calendar.id)}
                <div class="flex items-center gap-3 py-2">
                    {#if calendar.isEnabled}
                        <Checkbox.Root
                            size="lg"
                            readonly
                            id="check-{calendar.id}"
                            checked={calendar.isVisible}
                            disabled={!calendar.isEnabled}
                            style="{calendar.isVisible &&
                                `background-color: ${calendar.color}`};"
                            onclick={() => {
                                calendarStore.calendarVisibilityChanged(
                                    calendar.id,
                                    calendarContext.viewingDate
                                );
                            }}
                        />
                    {:else}
                        <div
                            class="h-5 w-5 rounded border border-border opacity-40"
                        ></div>
                    {/if}

                    <label
                        class="flex flex-col flex-1 min-w-0 gap-0.5"
                        for="check-{calendar.id}"
                    >
                        <p class="text-sm font-medium truncate">
                            {calendar.name}
                        </p>

                        <p class="text-xs text-muted-foreground">
                            {calendar.isGoogleCalendar ? 'Google Calendar' : 'Calendar'}
                        </p>
                    </label>

                    {#if calendar.isGoogleCalendar}
                        <Button.Root
                            size="sm"
                            variant="ghost"
                            onclick={() =>
                                calendarStore.toggleCalendarSync(
                                    calendar.id,
                                    calendarContext.viewingDate
                                )}
                        >
                            {#if calendar.isEnabled}
                                <span class="text-xs text-muted-foreground">
                                    Disable sync
                                </span>
                            {:else}
                                <span class="text-xs"> Enable sync </span>
                            {/if}
                        </Button.Root>
                    {:else}
                        <span class="text-xs text-muted-foreground"> Local </span>
                    {/if}
                </div>
            {:else}
                <p class="text-sm text-muted-foreground py-4 text-center">
                    No calendars available
                </p>
            {/each}
        </div>
    </div>
</NormalBottomSheet>

<NormalBottomSheet bind:isOpen={isSelectSheetOpen} maxHeight={500}>
    <div class="flex justify-center">
        <DateSelector
            mode="SINGLE"
            viewMode="DAY"
            onselect={ondateselect}
            startDate={calendarContext.viewingDate}
        />
    </div>
</NormalBottomSheet>

<LeftFloatingSheet bind:isOpen={isSideSheetOpen} maxHeight={300}>
    <div class="flex flex-col p-5 gap-5">
        <div class="flex flex-col gap-1">
            <h2 class="text-lg font-semibold tracking-tight">Calendar</h2>
            <p class="text-sm text-muted-foreground">Choose your calendar view</p>
        </div>

        <ToggleGroup.Base
            allowDeselect={false}
            type="SINGLE"
            class="flex flex-col gap-1"
            value={userSettingsStore.calendarMode.toString()}
            onselected={(selected) => {
                userSettingsStore.setCalendarMode(Number(selected) as UserCalendarMode);

                setTimeout(() => {
                    isSideSheetOpen = false;
                }, 200);
            }}
        >
            <ToggleGroup.Item value="1" class="justify-start flex gap-2">
                <CalendarDays size={20} />
                <span>Day</span>
            </ToggleGroup.Item>

            <ToggleGroup.Item value="2" class="justify-start flex gap-2">
                <CalendarRange size={20} />
                <span>Week</span>
            </ToggleGroup.Item>

            <ToggleGroup.Item value="3" class="justify-start flex gap-2">
                <Calendar size={20} />
                <span>Month</span>
            </ToggleGroup.Item>
        </ToggleGroup.Base>

        <div class="border-t border-border"></div>

        <div class="flex flex-col gap-2">
            <p
                class="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
                Integrations
            </p>

            <GoogleCalendarIntegration />
        </div>
    </div>
</LeftFloatingSheet>
