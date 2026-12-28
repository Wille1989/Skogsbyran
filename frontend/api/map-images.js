import { captureMaps, UnverifiedProperty } from '../server/minkarta/capture.js';

const steps = {
    authorize: 'kontrollera inloggningen',
    start: 'starta kartverktyget',
    open: 'öppna Min karta',
    search: 'hitta fastigheten',
    borders: 'läsa fastighetsgränserna',
    nearby: 'skapa närområdeskartan',
    region: 'skapa översikten',
};

let running = false;

export default async function handler(request, response) {
    response.setHeader('Cache-Control', 'private, no-store');
    response.setHeader('Content-Type', 'application/json');

    function fail(status, message) {
        response.statusCode = status;
        response.end(JSON.stringify({ message }));
    }

    if (request.method !== 'POST') return fail(405, 'Använd POST.');

    const { cookie, origin, 'x-xsrf-token': token } = request.headers;
    if (!cookie || !token || !origin) return fail(401, 'Logga in igen.');

    const designation = request.body?.designation;
    if (typeof designation !== 'string' || designation.length > 90) {
        return fail(422, 'Kontrollera fastighetsbeteckningen.');
    }

    // Skicka session och CSRF-token enbart till vår egen Laravel-server.
    const backend = process.env.VERCEL
        ? 'https://skogsbyran.onrender.com'
        : process.env.VITE_BACKEND_URL || 'http://localhost:8020';
    let step = 'authorize';
    let authorized;
    try {
        authorized = await fetch(backend + '/admin/map-images/authorize', {
            method: 'POST',
            redirect: 'error',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-XSRF-TOKEN': token,
                Cookie: cookie,
                Origin: origin,
            },
            body: JSON.stringify({ designation }),
            signal: AbortSignal.timeout(30000),
        });

        if (!authorized.ok) {
            if (authorized.status === 422) return fail(422, 'Ange kommun och fullständig fastighetsbeteckning.');
            return fail(authorized.status, 'Kunde inte bekräfta adminbehörigheten.');
        }

        if ((await authorized.json()).designation !== designation) return fail(403, 'Behörighet saknas.');
    } catch {
        return fail(503, 'Kunde inte nå inloggningstjänsten. Försök igen.');
    }

    if (running) return fail(429, 'En karta skapas redan.');
    running = true;
    try {
        const images = await captureMaps(designation, current => {
            step = current;
        });
        const result = JSON.stringify(images);
        if (result.length > 4400000) return fail(502, 'Kartbilderna är för stora. Prova ett annat kartutsnitt.');
        response.end(result);
    } catch (error) {
        if (error instanceof UnverifiedProperty) {
            return fail(422, 'Ingen säker träff. Kontrollera kommun och fastighetsbeteckning.');
        }

        console.error('Min karta', step, error.message.slice(0, 250));
        fail(502, 'Det gick inte att ' + steps[step] + '. Försök igen senare.');
    } finally {
        running = false;
    }
}
