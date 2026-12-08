import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => ({
    startTime: url.searchParams.get('start'),
    endTime: url.searchParams.get('end'),
});
