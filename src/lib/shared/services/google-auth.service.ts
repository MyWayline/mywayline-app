import { signIn, signOut } from '@choochmeque/tauri-plugin-google-auth-api';
import { invoke } from '@tauri-apps/api/core';
import { GOOGLE_CLIENT_ID } from '$app/env/public';
import { api } from '#lib/api/api.ts';
import { userStore } from '#lib/shared/stores/userStore.svelte.ts';
import { calendarStore } from '#lib/app/calendar/stores/calendarStore.svelte.ts';

export const googleAuthService = {
    async signInWithGoogleAccount() {
        try {
            const response = await signIn({
                clientId: GOOGLE_CLIENT_ID,
                scopes: ['openid', 'email', 'profile'],
            });

            const idToken = response.idToken;

            if (!idToken) {
                return { success: false, error: 'Authentication failed' };
            }

            const apiResponse = await api.auth.loginGoogle({ body: { idToken } });

            if (apiResponse.success) {
                const accessToken = apiResponse.data.accessToken;
                const refreshToken = apiResponse.data.refreshToken;
                if (!refreshToken || !accessToken) {
                    return { success: false, error: 'Authentication failed' };
                }

                await userStore.setSession(accessToken, refreshToken);

                return { success: true };
            }
            return { success: false, error: 'Authentication failed' };
        } catch (error) {
            return { success: false, error: 'Authentication failed' };
        }
    },
    async linkGoogleCalendar() {
        if (userStore.userData?.isGoogleLinked) {
            console.log('google alreadyl inked');
            return { success: true as const };
        }

        let serverAuthCode: string | null = null;
        try {
            const res = await invoke<{ serverAuthCode: string | null }>(
                'plugin:google-calendar-auth|authorize',
                {
                    clientId: GOOGLE_CLIENT_ID,
                    scopes: [
                        'email',
                        'https://www.googleapis.com/auth/calendar.events',
                        'https://www.googleapis.com/auth/calendar',
                    ],
                }
            );
            serverAuthCode = res.serverAuthCode;
        } catch (error) {
            return {
                success: false as const,
                error: error instanceof Error ? error.message : String(error),
            };
        }

        if (!serverAuthCode) {
            return {
                success: false as const,
                error: 'No authorization code returned from Google',
            };
        }

        const result = await api.calendar.linkAccount({
            path: { provider: 'GOOGLE' },
            body: { code: serverAuthCode, redirectUri: '' },
        });

        if (!result.success) {
            return { success: false as const, error: result.error.message };
        }
        const profileLoaded = await userStore.init();
        await calendarStore.sync();

        if (!profileLoaded) {
            return {
                success: false as const,
                error: 'Google was linked, but account status could not be refreshed.',
            };
        }

        return { success: true as const };
    },
    async unlinkGoogleCalendar() {
        try {
            await signOut();
            return { success: true };
        } catch (error) {
            return { success: false, error };
        }
    },
};
