export type MapWebSocketResponse = {
    type: 'Text';
    data: string;
};

export type MapWebSocketMessage = {
    op: 'ADD' | 'REMOVE' | 'UPDATE' | 'CLEAR';
    tier: number;
    d: MapWebSocketLocationModel[];
    cells: unknown[] | null;
};

export enum TransportMode {
    TRAIN = 'TRAIN',
    COMMUTER_TRAIN = 'COMMUTER_TRAIN',
    SUBWAY = 'SUBWAY',
    TRAM = 'TRAM',
    BUS = 'BUS',
    FERRY = 'FERRY',
    CABLE_CAR = 'CABLE_CAR',
}

export type MapWebSocketLocationModel = [
    id: string,
    name: string,
    latitude: number,
    longitude: number,
    tier: number,
    transportTypes: TransportMode[],
];

export type WebsocketPositionModel = {
    minLat: number;
    maxLat: number;
    minLon: number;
    maxLon: number;
    zoom: number;
};
