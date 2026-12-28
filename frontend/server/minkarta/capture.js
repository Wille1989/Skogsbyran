import { tmpdir } from 'node:os';

import { chromium } from 'playwright-core';

const viewport = { width: 1680, height: 1064 };
const width = 1440;
const height = 810;

export class UnverifiedProperty extends Error {}

async function selectProperty(page, designation) {
    // En ensam sökträff öppnas direkt, även vid ungefärlig sökning.
    // Sök på ett prefix så att vi kan kontrollera namnet i träfflistan.
    const search = page.getByRole('textbox', { name: 'Sök' });
    await search.fill(designation.slice(0, -1));
    await search.press('Enter');

    const names = page.locator('main li strong');
    await names.first().waitFor({ timeout: 8000 }).catch(() => {
        throw new UnverifiedProperty('Ingen verifierbar träfflista.');
    });

    const match = page.locator('main li').getByText(
        new RegExp('^' + designation.replaceAll('.', '\\.') + '$', 'iu')
    );

    for (let i = 0; i < 5 && !await match.count(); i++) {
        const more = page.getByRole('button', { name: 'Visa fler' });
        if (!await more.isVisible() || !await more.isEnabled()) break;

        const next = names.nth(await names.count());
        await more.click();
        await next.waitFor();
    }

    if (await match.count() !== 1) {
        throw new UnverifiedProperty('Ingen entydig, exakt träff.');
    }

    await match.click();
    await page.getByRole('button', { name: /Dölj markerade områden/, disabled: false }).waitFor();
}

async function setMap(page, aerial) {
    const layers = page.getByRole('button', { name: /Byt kartlager/ });
    await layers.click();
    const borders = page.getByText('Fastighetsgränser', { exact: true });

    if (await borders.evaluate(node => node.classList.contains('active')) !== aerial) {
        await borders.click();
    }

    await page.getByText(aerial ? 'Flygbild' : 'Karta', { exact: true }).click();
    if (await borders.evaluate(node => node.classList.contains('active')) !== aerial) {
        throw new Error('Kunde inte bekräfta gränslagret.');
    }
    await layers.click();
}

async function readScale(page) {
    return page.locator('.ol-scale-line-inner').evaluate(node => {
        const label = node.innerText.trim();
        const distance = parseFloat(label) * (label.endsWith('km') ? 1000 : 1);
        const pixels = node.getBoundingClientRect().width;
        if (!(distance > 0 && pixels > 0)) throw new Error('Kan inte läsa skalan.');
        return { label, pixels, metresPerPixel: distance / pixels };
    });
}

async function zoomOut(page, target) {
    const minus = page.getByRole('button', { name: '– remove' });

    for (let step = 0; step < 14; step++) {
        if ((await readScale(page)).metresPerPixel >= target * 0.9) return step;
        await minus.click();
        await page.waitForTimeout(380);
    }

    throw new Error('Önskad zoomnivå kunde inte nås.');
}

function watchMap(page) {
    // Playwright kan rapportera networkidle redan före nästa zoomning.
    const pending = new Set();
    let lastChange = 0;
    page.on('request', request => {
        pending.add(request);
        lastChange = Date.now();
    });

    function finish(request) {
        pending.delete(request);
        lastChange = Date.now();
    }

    page.on('requestfinished', finish);
    page.on('requestfailed', finish);

    return async function waitForTiles() {
        const start = Date.now();
        while (Date.now() - start < 30000) {
            if (!pending.size && Date.now() - Math.max(start, lastChange) > 1200) return;
            await page.waitForTimeout(200);
        }

        throw new Error('Kartlagren laddades inte klart inom 30 sekunder.');
    };
}

async function capture(page, waitForTiles) {
    await page.mouse.move(10, 10);
    await waitForTiles();
    const map = await page.locator('.ol-viewport').boundingBox();
    if (!map || map.width < width || map.height < height) throw new Error('Okänd kartstorlek.');

    const clip = {
        x: Math.round(map.x + (map.width - width) / 2),
        y: Math.round(map.y + (map.height - height) / 2),
        width,
        height,
    };

    const options = { clip, type: 'jpeg', quality: 92 };
    let image = await page.screenshot(options);
    for (let i = 0; i < 8; i++) {
        await page.waitForTimeout(550);
        const next = await page.screenshot(options);
        if (image.equals(next)) {
            const scale = await readScale(page);
            return { src: 'data:image/jpeg;base64,' + image.toString('base64'), scale };
        }

        image = next;
    }

    throw new Error('Kartbilden hann inte laddas färdigt.');
}

async function launchBrowser() {
    if (!process.env.VERCEL) return chromium.launch({ channel: 'chrome' });

    const { default: serverless } = await import('@sparticuz/chromium');
    const executablePath = await serverless.executablePath();

    return chromium.launch({
        executablePath,
        args: ['--no-zygote', '--disable-gpu'],
        env: {
            HOME: tmpdir(),
            PATH: process.env.PATH,
            FONTCONFIG_PATH: process.env.FONTCONFIG_PATH,
            LD_LIBRARY_PATH: process.env.LD_LIBRARY_PATH,
            LANG: 'C.UTF-8',
        },
    });
}

export async function captureMaps(designation, progress) {
    progress('start');
    const browser = await launchBrowser();

    try {
        progress('open');
        const context = await browser.newContext({ viewport, locale: 'sv-SE', serviceWorkers: 'block' });
        await context.route('**/*', route => {
            const url = new URL(route.request().url());
            const allowed = url.protocol === 'https:' && url.hostname.endsWith('.lantmateriet.se');
            return allowed ? route.continue() : route.abort();
        });
        const page = await context.newPage();
        const waitForTiles = watchMap(page);
        const response = await page.goto('https://minkarta.lantmateriet.se/', { waitUntil: 'domcontentloaded' });
        if (!response?.ok()) throw new Error('Min karta svarade med HTTP ' + response?.status());
        await page.getByRole('button', { name: 'Jag samtycker inte' }).click();
        progress('search');
        await selectProperty(page, designation);
        progress('borders');
        await setMap(page, true);
        const detail = await capture(page, waitForTiles);
        await page.getByRole('button', { name: /Dölj markerade områden/ }).click();
        const plain = await capture(page, waitForTiles);

        progress('nearby');
        await page.getByRole('button', { name: 'Rensa sökning' }).click();
        await setMap(page, false);
        const localSteps = await zoomOut(page, Math.max(16, 2 * detail.scale.metresPerPixel));
        const nearby = await capture(page, waitForTiles);
        progress('region');
        const regionSteps = await zoomOut(page, Math.max(64, 2 * nearby.scale.metresPerPixel));
        const region = await capture(page, waitForTiles);

        // Zoomknapparna halverar skalan utan att ändra mittpunkten.
        nearby.factor = 2 ** localSteps;
        region.factor = 2 ** (localSteps + regionSteps);
        for (const map of [nearby, region]) {
            const expected = detail.scale.metresPerPixel * map.factor;
            if (Math.abs(map.scale.metresPerPixel / expected - 1) > 0.02) {
                throw new Error('Zoomnivån kunde inte verifieras.');
            }
        }
        await page.close();
        return { detail, background: plain.src, nearby, region };
    } finally {
        await browser.close();
    }
}
