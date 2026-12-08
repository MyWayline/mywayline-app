import type { SavedLocationRequest } from '#lib/api/generated/types.gen.ts';
import type { SavedLocation } from '../models/savedLocation.model';
import { savedLocationService } from '../services/savedLocation.service';

class LocationStore {
    #savedLocations = $state<SavedLocation[]>([]);

    public get savedLocations(): SavedLocation[] {
        return this.#savedLocations;
    }

    // CRUD Operations
    public getLocationById(id: string) {
        return this.#savedLocations.find((item) => item.id === id);
    }

    public async createNewLocation(request: SavedLocationRequest) {
        const result = await savedLocationService.createNewLocation(request);
        if (result.success) {
            this.#savedLocations = [...this.#savedLocations, result.data];
        }

        return result;
    }

    public async editLocation(id: string, request: SavedLocationRequest) {
        const result = await savedLocationService.editSavedLocation(id, request);

        if (result.success) {
            this.#savedLocations = this.#savedLocations.map((location) =>
                location.id === id ? result.data : location
            );
        }

        return result;
    }

    public async deleteLocation(id: string) {
        const result = await savedLocationService.deleteLocation(id);

        if (result.success) {
            this.#savedLocations = this.#savedLocations.filter(
                (location) => location.id !== id
            );
        }

        return result;
    }

    // Init
    public async init() {
        const result = await savedLocationService.getAllLocations();

        if (!result) {
            this.#savedLocations = [];
            return;
        }

        this.#savedLocations = result;
    }
}

export const savedLocationStore = new LocationStore();
