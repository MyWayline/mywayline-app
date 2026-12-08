import {
    checkPermissions,
    requestPermissions,
    getCurrentPosition,
    watchPosition,
    type Position,
    clearWatch,
} from '@tauri-apps/plugin-geolocation';

export const geolocationService = {
    async tryRequestPermissions() {
        let permissions = await requestPermissions(['location']);
        console.log('requesting perm');
        if (permissions.location !== 'granted') {
            return false;
        }

        return true;
    },
    async getCurrentLocation() {
        let permissions = await checkPermissions();

        if (!(await this.tryRequestPermissions())) return false;

        return await getCurrentPosition({
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0,
        });
    },
    async isPermissionGiven() {
        const permissions = await checkPermissions();

        return permissions.location === 'granted';
    },
    async watchLocation(
        onUpdate: (position: Position) => void,
        onError?: (error: unknown) => void
    ): Promise<() => Promise<void>> {
        const hasPermission = await this.isPermissionGiven();

        if (!hasPermission) {
            throw Error('No permissions');
        }

        const watchId = await watchPosition(
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            },
            (position) => {
                if (position) onUpdate(position);
            }
        );

        return async () => {
            await clearWatch(watchId);
        };
    },
};
