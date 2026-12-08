<script lang="ts">
    import { Button, Input, RadioGroup, ToggleGroup } from '#lib';
    import * as FlowForm from '#lib/shared/components/FlowForm/index.ts';
    import { DateFormat, formatDate } from '#lib/shared/utils/DateFormatUtils.ts';
    import { getWeekDays } from '#lib/shared/utils/CalendarGridUtils.ts';
    import { ArrowLeft, MoveLeft } from '@lucide/svelte';
    import DateSelector from '#lib/shared/components/inputs/DateSelector.svelte';
    import { addYears } from 'date-fns';
    import type { RecurrenceForm } from './models/RecurrenceForm';

    let { values = $bindable() }: FlowForm.FlowFormProps<RecurrenceForm> = $props();
</script>

<div class="z-10 flex shrink-0 items-center gap-3">
    <FlowForm.Link back>
        <Button.Root
            variant="ghost"
            iconOnly
            class="size-10 shrink-0 rounded-full"
            aria-label="Go back"
        >
            <ArrowLeft class="size-5" />
        </Button.Root>
    </FlowForm.Link>

    <div>
        <h1 class="text-base font-semibold leading-tight">Recurrence</h1>
        <p class="mt-0.5 text-xs text-muted-foreground">
            Select how often the event repeatss
        </p>
    </div>
</div>
<div class="mt-6 flex flex-col">
    <RadioGroup.Root bind:value={values.frequency} class="flex flex-col gap-5">
        <!-- Don't repeat -->
        <div class="flex items-center space-x-3">
            <RadioGroup.Item value="none" id="recurrence-none" />
            <label
                for="recurrence-none"
                class="text-sm font-medium leading-none cursor-pointer"
            >
                Don't repeat
            </label>
        </div>

        <div class="flex items-center space-x-3">
            <RadioGroup.Item value="daily" id="recurrence-day" />
            <label
                for="recurrence-day"
                class="text-sm font-medium leading-none cursor-pointer"
            >
                Every day
            </label>
        </div>

        <div class="flex flex-col gap-3">
            <div class="flex items-center space-x-3">
                <RadioGroup.Item value="weekly" id="recurrence-week" />
                <label
                    for="recurrence-week"
                    class="text-sm font-medium leading-none cursor-pointer flex items-center gap-2"
                >
                    Every
                    <Input.Styled
                        bind:value={values.weekNumber}
                        appearance="underline"
                        class="w-8"
                        inputClass="w-8 text-center font-semibold text-muted-foreground"
                        type="text"
                        inputmode="numeric"
                        maxlength={1}
                        minlength={1}
                    />
                    weeks
                </label>
            </div>

            {#if values.frequency === 'weekly'}
                <ToggleGroup.Base
                    type="MULTIPLE"
                    class="flex gap-2 pl-7 pt-1"
                    bind:value={values.weekDays}
                >
                    {#each getWeekDays(new Date()) as day (day)}
                        <ToggleGroup.Item
                            variant="ghost"
                            value={day.getDay().toString()}
                            class="size-10  rounded-full text-xs font-medium"
                        >
                            {formatDate(day, DateFormat.WEEKDAY_SHORT)}
                        </ToggleGroup.Item>
                    {/each}
                </ToggleGroup.Base>
            {/if}
        </div>

        <div class="flex items-center space-x-3">
            <RadioGroup.Item value="monthly" id="recurrence-month" />
            <label
                for="recurrence-month"
                class="text-sm font-medium leading-none cursor-pointer"
            >
                Every month
            </label>
        </div>

        <div class="flex items-center space-x-3">
            <RadioGroup.Item value="yearly" id="recurrence-year" />
            <label
                for="recurrence-year"
                class="text-sm font-medium leading-none cursor-pointer"
            >
                Every Year
            </label>
        </div>
    </RadioGroup.Root>
    {#if values.frequency !== 'none'}
        <div class="mt-6">
            <p class="mb-3 text-sm font-medium">Ends</p>
            <RadioGroup.Root bind:value={values.ending} class="flex flex-col gap-4">
                <div class="flex items-center space-x-3">
                    <RadioGroup.Item value="never" id="recurrence-end-never" />
                    <label
                        for="recurrence-end-never"
                        class="text-sm font-medium leading-none cursor-pointer"
                        >Never</label
                    >
                </div>
                <div class="flex items-center space-x-3">
                    <RadioGroup.Item value="date" id="recurrence-end-date" />
                    <label
                        for="recurrence-end-date"
                        class="text-sm font-medium leading-none cursor-pointer"
                        >On date</label
                    >
                </div>
                {#if values.ending === 'date'}
                    <DateSelector
                        mode="SINGLE"
                        viewMode="DAY"
                        onselect={(date) => (values.untilDate = date)}
                        startDate={values.untilDate ?? addYears(new Date(), 1)}
                    />
                {/if}
                <div class="flex items-center space-x-3">
                    <RadioGroup.Item value="count" id="recurrence-end-count" />
                    <label
                        for="recurrence-end-count"
                        class="text-sm font-medium leading-none cursor-pointer flex items-center gap-2"
                    >
                        After
                        <Input.Styled
                            bind:value={values.count}
                            appearance="underline"
                            class="w-8"
                            inputClass="w-8 text-center font-semibold text-muted-foreground"
                            type="text"
                            inputmode="numeric"
                            maxlength={1}
                            minlength={1}
                        />
                        occurences
                    </label>
                </div>
            </RadioGroup.Root>
        </div>
    {/if}
</div>
