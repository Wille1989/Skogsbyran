import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider, dehydrate } from '@tanstack/react-query';

import Layout from './shared/components/Layout';
import App from './app/App';
import { siteTextsKey } from './modules/content/hooks/useSiteTexts';
import { baseURL } from './shared/config/baseURL';
import { propertyQueryKeys } from './modules/property/api/queryKeys';
import type { ResponseGetProperties, ResponseGetProperty } from './modules/property/types/types';
import { business, escapeHtml, metadataHtml, pageMetadata, siteUrl } from './shared/seo';

async function publicData(path: string, timeout = 15_000) {
    const origin = baseURL.startsWith('http') ? baseURL : 'https://skogsbyran.onrender.com';

    const response = await fetch(origin + path, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(timeout),
    });

    if (response.status === 404) return null;

    if (!response.ok) throw new Error(`Public API returned ${response.status}`);

    return response.json();
}

export async function renderPage(path: string, template: string, filter?: string) {
    const client = new QueryClient(); // Never share visitor data between requests.
    let status = 200;
    let property: ResponseGetProperty['property'] | undefined;
    const search = path === '/fastigheter' && filter ? '?' + new URLSearchParams({ status: filter }) : '';

    try {
        if (path === '/robots.txt')
            return {
                status,
                type: 'text/plain',
                body: `User-agent: *\nAllow: /\nDisallow: /backend/\nDisallow: /api/\nSitemap: ${siteUrl}/sitemap.xml\n`,
            };

        if (path === '/sitemap.xml') {
            const data = (await publicData('/properties')) as ResponseGetProperties;

            const paths = [
                '/',
                '/redovisning',
                '/fastigheter',
                '/integritetspolicy',
                '/cookies',
                ...data.properties
                    .filter((p) => p.details.isVisible)
                    .map((p) => `/property/${encodeURIComponent(p.propertyId)}`),
            ];

            return {
                status,
                type: 'application/xml',
                body: `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${escapeHtml(siteUrl + p)}</loc></url>`).join('')}</urlset>`,
            };
        }

        const propertyPath = /^\/property\/[^/]+$/.test(path);

        const knownPage =
            propertyPath ||
            ['/', '/redovisning', '/fastigheter', '/om-oss', '/integritetspolicy', '/cookies'].includes(path);

        // Default copy is available locally even when the API is starting up.
        const texts = knownPage ? publicData('/site-texts', 1_500).catch(() => null) : null;

        if (path === '/fastigheter') {
            const data = await publicData('/properties');

            if (!data) throw new Error('Missing property list');

            client.setQueryData(propertyQueryKeys.all, data);
        } else if (propertyPath) {
            const id = decodeURIComponent(path.split('/')[2]);

            const data = (await publicData(
                `/property/${encodeURIComponent(id)}`
            )) as ResponseGetProperty | null;

            if (data?.property.details.isVisible) {
                property = data.property;
                client.setQueryData(propertyQueryKeys.publicById(id), data);
            } else status = 404;
        } else if (!knownPage) status = 404;

        const copy = await texts;

        if (copy?.texts) client.setQueryData(siteTextsKey, copy);
    } catch {
        // An unavailable API must not turn a valid property into a permanent 404.
        status = 503;
    }

    const metadata = pageMetadata(path, property, status);
    const location = path === '/om-oss' ? '/' : path + search;

    const content = renderToString(
        <StaticRouter location={location}>
            {status === 200 ? (
                <App queryClient={client} />
            ) : (
                <QueryClientProvider client={client}>
                    <Layout>
                        {status === 503 ? (
                            <section>
                                <h1>Sidan kunde inte hämtas just nu</h1>
                                <p>Försök igen om en liten stund.</p>
                            </section>
                        ) : (
                            <section>
                                <h1>Sidan hittades inte</h1>
                                <p>Adressen finns inte eller är inte tillgänglig.</p>
                                <a href="/">Till startsidan</a>
                            </section>
                        )}
                    </Layout>
                </QueryClientProvider>
            )}
        </StaticRouter>
    );

    const state = JSON.stringify(dehydrate(client)).replace(/</g, '\\u003c');

    client.clear();

    const hydrate = status === 200 && path !== '/om-oss';

    const schema =
        status === 200
            ? `<script type="application/ld+json">${JSON.stringify(business).replace(/</g, '\\u003c')}</script>`
            : '';

    return {
        status,
        type: 'text/html',

        body: template
            .replace(/<title>.*?<\/title>/s, () => metadataHtml(metadata) + schema)
            .replace(
                '<div id="root"></div>',
                () =>
                    `<div id="root">${content}</div><script id="page-data" type="application/json" data-hydrate="${hydrate}">${state}</script>`
            ),
    };
}
