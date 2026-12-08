<script lang="ts">
    import { Button, Input, Select, Switch, ToggleGroup } from '#lib';
    import * as FlowForm from '#lib/shared/components/FlowForm/index.ts';
    import { isAfter, isBefore } from 'date-fns';
    import {
        Check,
        ChevronRight,
        Clock,
        MoveRight,
        Repeat2,
        Route,
    } from '@lucide/svelte';
    import { DateFormat, formatDate } from '#lib/shared/utils/DateFormatUtils.ts';
    import TimeSelector from '#lib/shared/components/inputs/TimeSelector.svelte';
    import DateSelector from '#lib/shared/components/inputs/DateSelector.svelte';
    import { CalendarFrequencyUtil } from '#lib/app/calendar/utils/RRules.ts';
    import type { EventForm } from './models/EventForm';
    import ColorSelector from '#lib/shared/components/inputs/ColorSelector.svelte';
    import { untrack } from 'svelte';
    import { calendarStore } from '../stores/calendarStore.svelte';

    let { values = $bindable(), mode }: FlowForm.FlowFormProps<EventForm> = $props();

    let selectedDateScreen = $state('');
    let selectedCalendar = $derived(
        calendarStore.calendars.find(
            (calendar) => calendar.id === values.originCalendarId
        )
    );

    let previousCalendarColor = $state<string | null>(null);

    $effect(() => {
        const currentCalendarColor = selectedCalendar?.color
            ? `${selectedCalendar.color}`
            : '#4285FF';

        if (previousCalendarColor && values.color === previousCalendarColor) {
            values.color = currentCalendarColor;
        }

        previousCalendarColor = currentCalendarColor;
    });

    const updateTime = (date: Date, hours?: number, minutes?: number) => {
        const updatedDate = new Date(date);

        if (hours !== undefined) updatedDate.setHours(hours);
        if (minutes !== undefined) updatedDate.setMinutes(minutes);

        return updatedDate;
    };

    const timeHourSelected = (index: number) => {
        if (selectedDateScreen === 'startTime') {
            values.startDate = updateTime(values.startDate, index);
        } else if (selectedDateScreen === 'endTime') {
            values.endDate = updateTime(values.endDate, index);
        }
    };

    const timeMinuteSelected = (index: number) => {
        if (selectedDateScreen === 'startTime') {
            values.startDate = updateTime(values.startDate, undefined, index);
        } else if (selectedDateScreen === 'endTime') {
            values.endDate = updateTime(values.endDate, undefined, index);
        }
    };

    const dateSelected = (date: Date) => {
        const updatedDate = updateTime(
            date,
            values.startDate.getHours(),
            values.startDate.getMinutes()
        );

        if (selectedDateScreen === 'startDate') {
            values.startDate = updatedDate;

            if (!isBefore(values.startDate, values.endDate)) {
                values.endDate = values.startDate;
            }
        } else if (selectedDateScreen === 'endDate') {
            values.endDate = updatedDate;

            if (!isAfter(values.endDate, values.startDate)) {
                values.startDate = values.endDate;
            }
        }
    };
</script>

<div class="flex justify-between items-center">
    <Input.Styled
        bind:value={values.title}
        placeholder="Title"
        appearance="plain"
        inputClass="w-full font-semibold text-2xl placeholder:text-muted-foreground"
    />
    <ColorSelector bind:value={values.color} defaultColor={untrack(() => values.color)} />
</div>
<hr class="bg-muted h-0.5 border-none rounded-full mb-4 mt-2" />
<div class="flex flex-col gap-4">
    <div class="flex justify-between items-center">
        <div class="flex gap-2 items-center">
            <Clock class="text-muted-foreground" size={20} />
            <label for="allday-switch" class="text-sm font-medium">Allday</label>
        </div>
        <Switch.Root bind:checked={values.isAllDay} id="allday-switch" size="md"
        ></Switch.Root>
    </div>
    <div>
        <ToggleGroup.Base
            type="SINGLE"
            bind:value={selectedDateScreen}
            class="flex justify-around items-center"
        >
            <div class="flex flex-col gap-1 content-center items-center">
                <ToggleGroup.BaseItem
                    value="startDate"
                    class="rounded-full min-h-6 w-min data-pressed:bg-muted px-2 text-muted-foreground whitespace-nowrap font-medium"
                    >{formatDate(
                        values.startDate,
                        DateFormat.WEEKDAY_DATE
                    )}</ToggleGroup.BaseItem
                >
                {#if !values.isAllDay}
                    <ToggleGroup.BaseItem
                        value="startTime"
                        class="rounded-full min-h-6 text-nowrap w-min data-pressed:bg-muted px-2 text-muted-foreground"
                        >{formatDate(
                            values.startDate,
                            DateFormat.TIME
                        )}</ToggleGroup.BaseItem
                    >
                {/if}
            </div>
            <MoveRight />
            <div class="flex flex-col gap-1 content-center items-center">
                <ToggleGroup.BaseItem
                    value="endDate"
                    class="rounded-full min-h-6 w-min data-pressed:bg-muted px-2 text-muted-foreground whitespace-nowrap font-medium"
                    >{formatDate(
                        values.endDate,
                        DateFormat.WEEKDAY_DATE
                    )}</ToggleGroup.BaseItem
                >
                {#if !values.isAllDay}
                    <ToggleGroup.BaseItem
                        value="endTime"
                        class="rounded-full min-h-6 text-nowrap w-min data-pressed:bg-muted px-2 text-muted-foreground"
                        >{formatDate(
                            values.endDate,
                            DateFormat.TIME
                        )}</ToggleGroup.BaseItem
                    >
                {/if}
            </div>
        </ToggleGroup.Base>
    </div>
    {#if selectedDateScreen.endsWith('Time') && !values.isAllDay}
        {@const isForStart = selectedDateScreen.startsWith('start')}

        <!-- Key so it re-inits when going from start to end or vice versa-->
        {#key selectedDateScreen}
            <div class="flex my-auto h-[146.24px] items-center gap-4 w-30 self-center">
                <TimeSelector
                    preset="hours"
                    startIndex={isForStart
                        ? values.startDate.getHours()
                        : values.endDate.getHours()}
                    onselectchange={timeHourSelected}
                />

                <div class="flex flex-col gap-3">
                    <div class="w-2 h-2 rounded-full bg-muted"></div>
                    <div class="w-2 h-2 rounded-full bg-muted"></div>
                </div>

                <TimeSelector
                    preset="minutes"
                    startIndex={isForStart
                        ? values.startDate.getMinutes()
                        : values.endDate.getMinutes()}
                    onselectchange={timeMinuteSelected}
                />
            </div>
        {/key}
    {:else if selectedDateScreen.endsWith('Date')}
        {@const isForStart = selectedDateScreen.startsWith('start')}

        <!-- Key so it re-inits when going from start to end or vice versa-->
        {#key selectedDateScreen}
            <div class="self-center">
                <DateSelector
                    mode="SINGLE"
                    viewMode="DAY"
                    onselect={dateSelected}
                    startDate={isForStart ? values.startDate : values.endDate}
                />
            </div>
        {/key}
    {/if}
    <hr class="bg-muted h-0.5 border-none rounded-full" />
    <div class="flex items-center justify-between">
        <div class="flex gap-2">
            <div
                class="size-5 rounded-full {!selectedCalendar
                    ? 'bg-muted-foreground'
                    : ''}"
                style={selectedCalendar
                    ? `background-color: ${selectedCalendar.color};`
                    : ''}
            ></div>
            <span class="text-sm font-medium">Calendar</span>
        </div>
        {#if calendarStore.calendars.length > 0}
            <Select.Root
                bind:value={values.originCalendarId}
                allowDeselect={false}
                disabled={mode === 'edit'}
            >
                <Select.Trigger>
                    {#snippet child({ props })}
                        <Button.Root
                            variant="ghost"
                            {...props}
                            class="max-h-6 py-0 flex items-center"
                        >
                            {selectedCalendar?.name ?? 'Choose calendar'}
                        </Button.Root>
                    {/snippet}
                </Select.Trigger>
                <Select.Content class="p-3">
                    {#each calendarStore.calendars as calendar (calendar.id)}
                        <Select.Item value={calendar.id} class="text-nowrap">
                            <div
                                class="flex w-full items-center justify-between gap-4 text-nowrap"
                            >
                                <span>{calendar.name ?? 'Calendar'}</span>
                                {#if values.originCalendarId === calendar.id}
                                    <Check class="size-4 shrink-0 text-primary" />
                                {/if}
                            </div>
                        </Select.Item>
                    {/each}
                </Select.Content>
            </Select.Root>
        {:else}
            <span class="text-sm text-muted-foreground">No calendars available</span>
        {/if}
    </div>
    <hr class="bg-muted h-0.5 border-none rounded-full" />
    <FlowForm.Link to="recurrence">
        <div class="flex justify-between items-center w-full">
            <div class="flex gap-2 items-center min-w-0 flex-1 mr-2">
                <Repeat2 class="text-muted-foreground shrink-0" size={20} />
                <span class="truncate text-sm font-medium"
                    >{CalendarFrequencyUtil.inputsToRRule(
                        values.frequency,
                        values.weekNumber,
                        values.weekDays
                    )?.toText() ?? 'No recurrence set'}</span
                >
            </div>
            <ChevronRight class="text-muted-foreground shrink-0" size={20} />
        </div>
    </FlowForm.Link>
    <hr class="bg-muted h-0.5 border-none rounded-full" />
    <div class="flex justify-between items-center">
        <div class="flex gap-2 items-center">
            <Route class="text-muted-foreground" size={20} />
            <span class="text-sm font-medium">No journey set</span>
        </div>
        <ChevronRight class="text-muted-foreground" size={20} />
    </div>
    <hr class="bg-muted h-0.5 border-none rounded-full" />
</div>
