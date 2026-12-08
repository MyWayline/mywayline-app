import { userStore } from '#lib/shared/stores/userStore.svelte.ts';
import { MAP_WS_URL } from '$app/env/public';
import WebSocket, { type Message } from '@tauri-apps/plugin-websocket';
import type {
    MapWebSocketLocationModel,
    MapWebSocketMessage,
    WebsocketPositionModel,
} from '../types/MapLocationWebsocket.types';
import { SvelteMap } from 'svelte/reactivity';
import type { MapStationLocation } from '../types/Map.types';

class MapWebSocketLocationService {
    #status: 'disconnected' | 'connecting' | 'connected' = 'disconnected';
    #ws: WebSocket | null = null;
    #stationLocations = new SvelteMap<string, MapStationLocation>();

    get connected() {
        return this.#status === 'connected';
    }

    get stationLocations() {
        return this.#stationLocations;
    }

    async connect() {
        if (this.#status === 'connected' || this.#status === 'connecting') {
            return;
        }
        const token = userStore.accessToken;

        if (!token) {
            // Refresh
            return;
        }

        this.#status = 'connecting';

        try {
            const url = `${MAP_WS_URL}?token=${encodeURIComponent(token)}`;

            const socket = await WebSocket.connect(url);

            this.#ws = socket;
            this.#status = 'connected';

            console.log('[WS] Connected successfully');

            // Listen for incoming messages and connection errors.
            socket.addListener((message) => {
                this.receiveData(message);
            });
        } catch (error) {
            console.log('[WS] Error. Reconnecting. 1');
            this.reconnect();
        }
    }

    private receiveData(message: Message) {
        if (message.type !== 'Text') return;

        const data: MapWebSocketMessage = JSON.parse(message.data);
        console.log(data);
        switch (data.op) {
            case 'ADD':
            case 'UPDATE':
                for (const [
                    id,
                    name,
                    latitude,
                    longitude,
                    tier,
                    transportTypes,
                ] of data.d) {
                    this.#stationLocations.set(id, {
                        id,
                        name,
                        latitude,
                        longitude,
                        transportTypes,
                    });
                }
                break;
            case 'REMOVE':
                for (const [id] of data.d) {
                    this.#stationLocations.delete(id);
                }
                break;
            case 'CLEAR':
                this.#stationLocations.clear();
                break;
        }
    }

    async updatePosition(model: WebsocketPositionModel) {
        if (!this.#ws || this.#status !== 'connected') {
            console.warn('[WS] Not connected. Position not sent');
            return;
        }

        try {
            await this.#ws.send(JSON.stringify(model));
        } catch (error) {
            console.log('[WS] Error. Reconnecting. 2', error);
            this.reconnect();
        }
    }

    private reconnect() {
        this.#status = 'disconnected';
        this.#ws = null;
        this.connect();
    }
}

export const mapWebSocketLocationService = new MapWebSocketLocationService();
