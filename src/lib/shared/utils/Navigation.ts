import { goto } from '$app/navigation';
import { page } from '$app/state';

const RETURN_PARAM = 'returnTo';
const CREATED_PARAM = 'created';

export const navigationUtils = {
    gotoWithReturn(path: string, returnTo?: string) {
        const back = returnTo ?? page.url.pathname + page.url.search;
        const url = new URL(path, page.url.origin);
        url.searchParams.set(RETURN_PARAM, back);
        return goto(url.pathname + url.search);
    },
    getReturnTo(fallback: string) {
        const value = page.url.searchParams.get(RETURN_PARAM);
        return value?.startsWith('/app/') ? value : fallback;
    },
    return(fallback: string) {
        const url = new URL(navigationUtils.getReturnTo(fallback), page.url.origin);
        return goto(url.pathname + url.search);
    },
    finishAndReturnWithCreated(fallback: string, createdId?: string) {
        const url = new URL(navigationUtils.getReturnTo(fallback), page.url.origin);
        if (createdId) url.searchParams.set(CREATED_PARAM, createdId);
        return goto(url.pathname + url.search);
    },
};

export const CREATED_QUERY_PARAM = CREATED_PARAM;
