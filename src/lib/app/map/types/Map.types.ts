import type { FeatureCollection, Feature, Point } from 'geojson';

export interface PointProps {
    id: string | number;
    [key: string]: unknown;
}

export type MarkerFeatureCollection = FeatureCollection<Point, PointProps>;
