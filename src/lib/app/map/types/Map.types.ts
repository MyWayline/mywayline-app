import type { FeatureCollection, Feature, Point } from 'geojson';
import { TransportMode } from './MapLocationWebsocket.types';

export type PointProps = {
    id: string | number;
    [key: string]: unknown;
};

export type MarkerFeatureCollection = FeatureCollection<Point, PointProps>;

export type MapStationLocation = {
    id: string;
    name: string;
    latitude: number;
    longitude: number;
    transportTypes: TransportMode[];
};
