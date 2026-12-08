import { createContext } from 'svelte';
import { Map } from 'maplibre-gl';

type MapContext = {
    map: Map | null | undefined;
};

export const [getMapContext, setMapContext] = createContext<MapContext>();
