import {
    isApiErrorPayload,
    type ApiErrorPayload,
    type ApiResult,
} from '#lib/shared/types/HeyApi.types.ts';
import {
    loginUser,
    logoutUser,
    registerUser,
    refreshToken,
    getUserDetails,
    createEvent,
    getEvent,
    updateEvent,
    logInWithGoogle,
    getAllEvents,
    getCalendars,
    linkAccount,
    deleteEvent,
    triggerSync,
    updateDirection,
    unlinkAccount,
    getSavedLocations,
    getSavedLocationById,
    createSavedLocation,
    updateSavedLocation,
    deleteSavedLocation,
} from './generated/sdk.gen';

type SdkResponse<T> = {
    data?: T;
    error?: unknown;
    response?: Response;
};

type IsEmptyData<T> = [T] extends [undefined | void | never]
    ? true
    : unknown extends T
      ? true
      : false;

type ResolvedData<T> = IsEmptyData<T> extends true ? null : NonNullable<T>;

const apiCall = async <T>(
    request: () => Promise<SdkResponse<T>>,
    allowEmpty = false
): Promise<ApiResult<ResolvedData<T>>> => {
    try {
        const result = await request();

        if (result.error != null) {
            const error: ApiErrorPayload = isApiErrorPayload(result.error)
                ? result.error
                : {};
            console.log(result);
            return {
                success: false,
                error: {
                    message:
                        error.detail ?? error.title ?? error.message ?? 'Request failed',
                    status: error.status ?? result.response?.status,
                },
            };
        }

        if (result.response && !result.response.ok) {
            console.log(result);
            return {
                success: false,
                error: {
                    message: result.response.statusText || 'Request failed',
                    status: result.response.status,
                },
            };
        }

        // Only fail on missing data if this endpoint actually expects a response body
        if (!allowEmpty && result.data == null && result.response?.status !== 204) {
            return {
                success: false,
                error: { message: 'No response data' },
            };
        }

        return {
            success: true,
            data: (result.data ?? null) as ResolvedData<T>,
        };
    } catch (cause) {
        console.error('API request failed', cause);
        return {
            success: false,
            error: {
                message:
                    cause instanceof Error && cause.message
                        ? cause.message
                        : 'Network error',
            },
        };
    }
};

const withErrorHandling =
    <TArgs extends unknown[], TData>(
        fn: (...args: TArgs) => Promise<SdkResponse<TData>>,
        options?: { allowEmpty?: boolean }
    ) =>
    (...args: TArgs): Promise<ApiResult<ResolvedData<TData>>> =>
        apiCall<TData>(() => fn(...args), options?.allowEmpty);

export const api = {
    auth: {
        login: withErrorHandling(loginUser),
        logout: withErrorHandling(logoutUser, { allowEmpty: true }),
        register: withErrorHandling(registerUser),
        refreshToken: withErrorHandling(refreshToken),
        loginGoogle: withErrorHandling(logInWithGoogle),
    },
    user: {
        getDetails: withErrorHandling(getUserDetails),
    },
    calendar: {
        getEventById: withErrorHandling(getEvent),
        createEvent: withErrorHandling(createEvent),
        updateEvent: withErrorHandling(updateEvent),
        getAllEvents: withErrorHandling(getAllEvents),
        getCalendars: withErrorHandling(getCalendars),
        linkAccount: withErrorHandling(linkAccount, { allowEmpty: true }),
        deleteEvent: withErrorHandling(deleteEvent, { allowEmpty: true }),
        sync: withErrorHandling(triggerSync, { allowEmpty: true }),
        updateSyncDirection: withErrorHandling(updateDirection, { allowEmpty: true }),
        unlinkSyncedAccount: withErrorHandling(unlinkAccount, { allowEmpty: true }),
    },
    savedLocations: {
        getAllLocations: withErrorHandling(getSavedLocations),
        getLocationById: withErrorHandling(getSavedLocationById),
        createLocation: withErrorHandling(createSavedLocation),
        editLocation: withErrorHandling(updateSavedLocation),
        deleteLocation: withErrorHandling(deleteSavedLocation),
    },
};
