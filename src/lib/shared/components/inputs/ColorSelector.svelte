<script lang="ts">
    import { Button, Select } from '#lib';
    import { getContrastColor } from '#lib/shared/utils/MiscUtils.ts';
    import { cn } from '#lib/shared/utils/tw-merge.ts';
    import { Palette } from '@lucide/svelte';

    const DEFAULT_COLORS = [
        '#4285F4',
        '#34A853',
        '#EA4335',
        '#FBBC05',
        '#FA7B17',
        '#A142F4',
        '#24B2BB',
        '#EC407A',
        '#78909C',
        '#107C41',
        '#0063B1',
        '#8D6E63',
    ];

    let {
        value = $bindable('#4285F4'),
        defaultColor,
        colors = DEFAULT_COLORS,
        side = 'left',
        disabled = false,
        label = 'Choose color',
        class: className,
    }: {
        value?: string;
        defaultColor?: string;
        colors?: string[];
        side?: 'left' | 'right' | 'top' | 'bottom';
        disabled?: boolean;
        label?: string;
        class?: string;
    } = $props();

    // Default first, without duplicating it if it is also a preset
    // Always lowercase hex, because some might be saved with lower and upper
    const palette = $derived.by(() => {
        if (!defaultColor) return colors;

        const filteredColors = colors.filter(
            (color) => color.toLowerCase() !== defaultColor.toLowerCase()
        );

        return [
            defaultColor,
            ...(filteredColors.length < colors.length
                ? filteredColors
                : filteredColors.slice(0, -1)),
        ];
    });

    const isCustom = $derived(
        !palette.some((color) => color.toLowerCase() === value.toLowerCase())
    );

    let customColor = $state('#1043B1');

    $effect(() => {
        if (isCustom) customColor = value;
    });

    const handleCustomInput = (event: Event) => {
        const color = (event.currentTarget as HTMLInputElement).value;
        customColor = color;
        value = color;
    };
</script>

<Select.Root bind:value allowDeselect={false} {disabled}>
    <Select.Trigger>
        {#snippet child({ props })}
            <Button.Root
                variant="ghost"
                iconOnly
                aria-label={label}
                {disabled}
                {...props}
                class={cn('p-1 rounded-full hover:bg-muted transition-colors', className)}
            >
                <div class="w-5 h-5 rounded-full" style:background-color={value}></div>
            </Button.Root>
        {/snippet}
    </Select.Trigger>

    <Select.Content class="grid min-w-30 grid-cols-4 gap-2 p-3" {side}>
        {#each palette as color, index (color)}
            <Select.Item
                value={color}
                aria-label={defaultColor && index === 0 ? `Default ${color}` : color}
                class="flex rounded-lg items-center justify-center p-1 outline-none"
            >
                <div
                    class="w-6 h-6 rounded-full flex items-center justify-center"
                    style:background-color={color}
                >
                    {#if color.toLowerCase() === value.toLowerCase()}
                        <div class="w-2 h-2 rounded-full shadow-sm bg-bg-primary"></div>
                    {/if}
                </div>
            </Select.Item>
        {/each}

        <div class="col-span-4 flex items-center pt-2 mt-0.5 border-t border-border">
            <div class="flex items-center gap-2 min-w-0">
                <div class="relative flex size-11 shrink-0 items-center justify-center">
                    <div
                        class="w-6 h-6 rounded-full flex items-center justify-center {isCustom
                            ? 'ring-2 ring-focus ring-offset-2 ring-offset-bg-primary'
                            : ''}"
                        style:background-color={customColor}
                    >
                        <Palette
                            size={16}
                            style="color: {getContrastColor(customColor)}"
                        />
                    </div>
                    <input
                        type="color"
                        value={customColor}
                        oninput={handleCustomInput}
                        aria-label="Choose custom color"
                        class="absolute inset-0 size-full cursor-pointer opacity-0"
                    />
                </div>
                <div class="flex flex-col min-w-0">
                    <span class="text-xs font-medium leading-tight">Custom</span>
                    <span
                        class="text-[11px] font-mono uppercase text-muted-foreground truncate"
                    >
                        {customColor}
                    </span>
                </div>
            </div>
        </div>
    </Select.Content>
</Select.Root>
