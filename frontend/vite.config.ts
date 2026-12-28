import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
    build: { copyPublicDir: !isSsrBuild },

    // Vercel can omit the react-router/dom entry point when tracing external dependencies.
    ssr: {
        noExternal: ['react-router', 'react-router-dom'],
    },

    plugins: [
        react(),
        {
            name: 'local-map-images',
            apply: 'serve',
            configureServer(server) {
                server.middlewares.use('/api/map-images', async (request, response, next) => {
                    try {
                        let input = '';
                        for await (const chunk of request) {
                            input += chunk;
                            if (input.length > 1024) {
                                response.writeHead(413).end();
                                return;
                            }
                        }

                        const { default: handler } = await server.ssrLoadModule('/api/map-images.js');
                        await handler({
                            method: request.method,
                            headers: request.headers,
                            body: JSON.parse(input || '{}'),
                        }, response);
                    } catch (error) {
                        next(error);
                    }
                });
            },
        },
        {
            name: 'skogsbyran-pwa',
            apply: (_config, environment) => environment.command === 'build' && !environment.isSsrBuild,

            generateBundle(_options, bundle) {
                const icons = [
                    'skogsbyranIcon.png',
                    'pwa-192.png',
                    'pwa-512.png',
                    'pwa-maskable-512.png',
                    'apple-touch-icon.png',
                ];

                // Keep lazy maps and administration out of the installation download.
                const assets = Object.values(bundle)
                    .flatMap((file) =>
                        file.type === 'chunk' && file.isEntry
                            ? [file.fileName, ...(file.viteMetadata?.importedCss ?? [])]
                            : []
                    )
                    .filter((path) => path.startsWith('assets/'))
                    .sort();

                const template = readFileSync(new URL('./pwa/sw.js', import.meta.url), 'utf8');
                const hash = createHash('sha256').update(template);

                for (const path of assets) {
                    const output = bundle[path];

                    hash.update(path).update(output.type === 'chunk' ? output.code : output.source);
                }

                for (const icon of icons)
                    hash.update(readFileSync(new URL(`./public/icon/${icon}`, import.meta.url)));

                this.emitFile({
                    type: 'asset',
                    fileName: 'sw.js',

                    source: template
                        .replace('__CACHE_VERSION__', hash.digest('hex').slice(0, 16))
                        .replace(
                            '__STATIC_ASSETS__',
                            JSON.stringify([
                                ...assets.map((path) => `/${path}`),
                                ...icons.map((icon) => `/icon/${icon}`),
                            ])
                        ),
                });
            },
        },
    ],

    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
}));
