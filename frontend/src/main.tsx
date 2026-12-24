import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import './index.css';

import App from './app/App.tsx';

import { recordEvent } from '@/modules/analytics/api/api';

import { QueryClient, hydrate } from '@tanstack/react-query';

const queryClient = new QueryClient();

const pageData = document.getElementById('page-data');

if (pageData?.textContent) {
    hydrate(queryClient, JSON.parse(pageData.textContent));
    pageData.remove();
}

// Only an explicitly installed app needs the extra static cache.
if (
    import.meta.env.PROD &&
    window.isSecureContext &&
    'serviceWorker' in navigator &&
    window.matchMedia('(display-mode: standalone)').matches
) {
    const register = () => {
        void navigator.serviceWorker
            .register('/sw.js?installed', { scope: '/', updateViaCache: 'none' })
            .catch((error) => console.warn('PWA registration failed:', error));
    };

    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
}

// Once per public document load, outside React's StrictMode effect replay.
if (!/^\/admin(?:\/|$)/i.test(window.location.pathname)) {
    recordEvent({ event_type: 'visitor' });
}

const router = createBrowserRouter([{ path: '*', element: <App queryClient={queryClient} /> }]);

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <RouterProvider router={router} />
    </StrictMode>
);
