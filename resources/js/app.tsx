import { createInertiaApp } from '@inertiajs/react';

const appName = import.meta.env.VITE_APP_NAME || "Karsa Gentleman's Barbershop";

void createInertiaApp({
    title: (title) => (title ? `${title}` : appName),
    layout: () => null,
    strictMode: true,
    progress: {
        color: '#f59e0b',
    },
});
