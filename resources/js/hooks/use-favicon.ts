import { useEffect } from 'react';

export function useFavicon(logoUrl?: string | null): void {
    useEffect(() => {
        if (typeof document === 'undefined') {
            return;
        }

        const head = document.head;
        const existingIcons = head.querySelectorAll<HTMLLinkElement>(
            'link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]',
        );

        existingIcons.forEach((link) => link.remove());

        if (logoUrl) {
            const icon = document.createElement('link');
            icon.rel = 'icon';
            icon.href = logoUrl;
            head.appendChild(icon);

            const appleIcon = document.createElement('link');
            appleIcon.rel = 'apple-touch-icon';
            appleIcon.href = logoUrl;
            head.appendChild(appleIcon);
            return;
        }

        const ico = document.createElement('link');
        ico.rel = 'icon';
        ico.href = '/favicon.ico';
        ico.sizes = 'any';
        head.appendChild(ico);

        const svg = document.createElement('link');
        svg.rel = 'icon';
        svg.href = '/favicon.svg';
        svg.type = 'image/svg+xml';
        head.appendChild(svg);
    }, [logoUrl]);
}
