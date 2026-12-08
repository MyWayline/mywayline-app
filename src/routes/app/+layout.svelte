<script lang="ts">
    import { Calendar, House, Map, Search, Settings } from '@lucide/svelte';
    import { Button } from '#lib';
    import { goto } from '$app/navigation';
    import { page } from '$app/state';
    import { SsgoiLayoutBoundary } from '@ssgoi/svelte';

    let { children } = $props();

    const navigationBarRoutes = $derived([
        { name: 'Home', path: '/app/home', icon: House },
        { name: 'Map', path: '/app/map', icon: Map },
        { name: 'Search', path: '/app/search', icon: Search },
        { name: 'Calendar', path: '/app/calendar', icon: Calendar },
        { name: 'Settings', path: '/app/settings', icon: Settings },
    ]);

    const routesWithoutNavbar = ['/app/calendar/edit/event', '/app/calendar/create'];

    const hideBottomNav = $derived(routesWithoutNavbar.includes(page.url.pathname));
</script>

<div class="flex h-full min-h-0 flex-col overflow-hidden">
    <main class="relative isolate flex min-h-0 flex-1 flex-col overflow-hidden">
        <SsgoiLayoutBoundary class="relative block h-full min-h-0 w-full overflow-hidden">
            {@render children()}
        </SsgoiLayoutBoundary>
    </main>

    {#if !hideBottomNav}
        <nav class="flex shrink-0 flex-col bg-bg-primary">
            <div class="flex h-15 items-center justify-around">
                {#each navigationBarRoutes as route}
                    <div class="relative flex flex-col items-center justify-center">
                        <Button.Root
                            variant="ghost"
                            iconOnly
                            onclick={() => goto(route.path)}
                        >
                            <route.icon size={20} />
                        </Button.Root>

                        <span
                            class="absolute -bottom-1 block size-1.5 rounded-full bg-accent transition-opacity duration-200 {page.url.pathname.startsWith(
                                route.path
                            )
                                ? 'opacity-100'
                                : 'opacity-0'}"
                        ></span>
                    </div>
                {/each}
            </div>
        </nav>
    {/if}
</div>
