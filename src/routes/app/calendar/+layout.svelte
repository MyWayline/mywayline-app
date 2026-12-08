<script lang="ts">
    import CalendarPage from '#lib/app/calendar/components/CalendarPage.svelte';
    import { fly } from 'svelte/transition';
    import { cubicOut } from 'svelte/easing';
    import { page } from '$app/state';

    let { children } = $props();
    const isFormsActive = $derived(page.url.pathname !== '/app/calendar');
    const isEdit = $derived(page.url.pathname === '/app/calendar/edit/event');
</script>

<div class="relative h-full min-h-0 overflow-hidden">
    <div class="h-full" inert={isFormsActive}>
        <CalendarPage />
    </div>

    {#if isFormsActive}
        <div
            class="absolute inset-0 z-50 {isEdit ? 'bg-bg-primary' : 'bg-bg-secondary'}"
            transition:fly={{ y: '100%', opacity: 1, duration: 300, easing: cubicOut }}
        >
            {@render children()}
        </div>
    {/if}
</div>
