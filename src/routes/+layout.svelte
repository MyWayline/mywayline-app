<!-- src/routes/+layout.svelte -->
<script lang="ts">
    import { Ssgoi, SsgoiLayoutBoundary } from '@ssgoi/svelte';
    import '../app.css';
    import { ssgoiConfig } from '#lib/config/ssgio-config.ts';
    import { page } from '$app/state';
    import { onNavigate } from '$app/navigation';

    let { children } = $props();

    const framework = {
        getRoute: () => ({ pathname: page.url.pathname }),
        onNavigate,
    };
</script>

<div class="app-shell">
    <div class="safe-viewport">
        <Ssgoi config={ssgoiConfig} {framework}>
            <SsgoiLayoutBoundary class="h-full w-full">
                {@render children()}
            </SsgoiLayoutBoundary>
        </Ssgoi>
    </div>
</div>

<style>
    :global(*) {
        box-sizing: border-box;
    }
    :global(html),
    :global(body) {
        width: 100%;
        height: 100%;
        margin: 0;
        padding: 0;
        overflow: hidden;
    }

    .app-shell {
        width: 100%;
        height: 100dvh;
        overflow: hidden;
        padding-top: env(safe-area-inset-top, 0px);
        padding-right: env(safe-area-inset-right, 0px);
        padding-bottom: env(safe-area-inset-bottom, 0px);
        padding-left: env(safe-area-inset-left, 0px);
    }

    .safe-viewport {
        position: relative;
        z-index: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
    }
</style>
