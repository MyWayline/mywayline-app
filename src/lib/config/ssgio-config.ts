import type { SsgoiConfig } from '@ssgoi/svelte';
import { drill, slide } from '@ssgoi/svelte/view-transitions';

export const ssgoiConfig: SsgoiConfig = {
    layouts: [{ paths: '/app/**' }],
    transitions: [
        {
            from: '/app/map',
            to: '/app/savedlocations',
            transition: drill(),
        },
        {
            on: '/auth/**',
            except: '/auth',
            transition: slide(),
        },
        {
            on: '/app/savedlocations/**',
            except: '/app/savedlocations',
            transition: drill(),
        },
    ],
};
