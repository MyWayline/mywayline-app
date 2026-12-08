import { api } from '#lib/api/api.ts';
import type {
    SavedLocationRequest,
    SavedLocationResponse,
} from '#lib/api/generated/types.gen.ts';
import type { ServiceResult } from '#lib/shared/types/Forms.types.ts';
import type { SavedLocation } from '../models/savedLocation.model';

export const savedLocationService = {
    async getLocationById(id: string): Promise<ServiceResult<SavedLocation>> {
        const result = await api.savedLocations.getLocationById({ path: { id } });

        if (result.success) {
            return {
                success: true,
                data: mapSavedLocation(result.data),
            };
        } else {
            return { success: false, message: result.error.message };
        }
    },
    async getAllLocations() {
        const result = await api.savedLocations.getAllLocations();
        if (!result.success) return null;

        return result.data.map(mapSavedLocation);
    },
    async editSavedLocation(
        id: string,
        request: SavedLocationRequest
    ): Promise<ServiceResult<SavedLocation>> {
        const result = await api.savedLocations.editLocation({
            body: request,
            path: { id },
        });

        if (result.success) {
            return {
                success: true,
                data: mapSavedLocation(result.data),
            };
        } else {
            return { success: false, message: result.error.message };
        }
    },
    async deleteLocation(id: string): Promise<ServiceResult<null>> {
        const result = await api.savedLocations.deleteLocation({ path: { id } });

        if (result.success) {
            return result;
        } else {
            return {
                success: false,
                message: result.error.message,
            };
        }
    },
    async createNewLocation(
        request: SavedLocationRequest
    ): Promise<ServiceResult<SavedLocation>> {
        const result = await api.savedLocations.createLocation({ body: request });
        if (result.success) {
            return {
                success: true,
                data: mapSavedLocation(result.data),
            };
        } else {
            return { success: false, message: result.error.message };
        }
    },
};

const mapSavedLocation = (object: SavedLocationResponse): SavedLocation => {
    return {
        id: object.id,
        name: object.name,
        description: object.description,
        color: object.color,
        isHome: object.isHome,
        lat: object.latitude,
        lng: object.longitude,
    };
};
