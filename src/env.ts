import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
    GOOGLE_CLIENT_ID: {
        public: true,
    },
    ADDRESS_SERVER_URL: {
        public: true,
    },
    MAP_WS_URL: {
        public: true,
    },
});
