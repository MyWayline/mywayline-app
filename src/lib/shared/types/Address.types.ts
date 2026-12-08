import type { Feature, FeatureCollection, Point } from 'geojson';

export type AddressProperties = {
    osm_id: number;
    osm_type: string;
    osm_key?: string;
    osm_value?: string;
    name?: string;
    street?: string;
    housenumber?: string;
    postcode?: string;
    city?: string;
    district?: string;
    state?: string;
    country?: string;
    [key: string]: unknown;
};

export type AddressFeature = Feature<Point, AddressProperties>;
export type AddressResponse = FeatureCollection<Point, AddressProperties>;
