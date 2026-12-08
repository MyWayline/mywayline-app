import {
    TrainFront,
    Train,
    TramFront,
    Bus,
    Ship,
    CableCar,
    LucideComponent,
    type LucideProps,
} from '@lucide/svelte';
import { TransportMode } from '../types/MapLocationWebsocket.types';
import type { Component, SvelteComponent } from 'svelte';

const transportIcons: Record<TransportMode, Component<LucideProps>> = {
    [TransportMode.TRAIN]: TrainFront,
    [TransportMode.COMMUTER_TRAIN]: Train,
    [TransportMode.SUBWAY]: Train,
    [TransportMode.TRAM]: TramFront,
    [TransportMode.BUS]: Bus,
    [TransportMode.FERRY]: Ship,
    [TransportMode.CABLE_CAR]: CableCar,
};

const transportPriority: TransportMode[] = [
    TransportMode.TRAIN,
    TransportMode.COMMUTER_TRAIN,
    TransportMode.SUBWAY,
    TransportMode.TRAM,
    TransportMode.FERRY,
    TransportMode.CABLE_CAR,
    TransportMode.BUS,
];

export const getTransportIcon = (
    transportTypes: TransportMode[]
): Component<LucideProps> => {
    const primaryTransport = transportPriority.find((mode) =>
        transportTypes.includes(mode)
    );

    return primaryTransport ? transportIcons[primaryTransport] : Bus;
};
