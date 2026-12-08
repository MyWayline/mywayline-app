import { ADDRESS_SERVER_URL } from '$app/env/public';
import type { AddressFeature, AddressResponse } from '../types/Address.types';

const reverseGeocodeCache = new Map<string, AddressFeature[]>();
const pendingRequests = new Map<string, Promise<AddressFeature[]>>();

export const addressService = {
    async search(
        query: string,
        { limit = 5, signal }: { limit?: number; signal?: AbortSignal }
    ): Promise<AddressFeature[]> {
        if (!query.trim()) return [];

        const url = new URL(ADDRESS_SERVER_URL + '/api');

        url.searchParams.set('q', query);
        url.searchParams.set('limit', String(limit));

        const response = await fetch(url.toString(), { signal });
        if (!response.ok) {
            return [];
        }

        const data: AddressResponse = await response.json();

        return data.features ?? [];
    },
    async locationToAddress(
        lng: number,
        lat: number,
        signal?: AbortSignal
    ): Promise<AddressFeature[]> {
        // Round coordinates to approximately 1 meter precision
        const key = `${lng.toFixed(5)},${lat.toFixed(5)}`;

        // Return cached result if it's there
        const cached = reverseGeocodeCache.get(key);
        if (cached) return cached;

        // Reuse an ongoing request if already requested
        const pending = pendingRequests.get(key);
        if (pending) return pending;

        const request = (async () => {
            try {
                const url = new URL(ADDRESS_SERVER_URL + '/reverse');

                url.searchParams.set('lon', lng.toString());
                url.searchParams.set('lat', lat.toString());

                const response = await fetch(url.toString(), { signal });

                if (!response.ok) return [];

                const data: AddressResponse = await response.json();
                const features = data.features ?? [];

                reverseGeocodeCache.set(key, features);

                return features;
            } finally {
                pendingRequests.delete(key);
            }
        })();

        pendingRequests.set(key, request);

        return request;
    },
};
