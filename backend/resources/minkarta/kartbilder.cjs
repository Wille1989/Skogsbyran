const { chromium } = require('playwright-core');

const [input] = process.argv.slice(2);
const designation = input?.trim().replace(/\s+/g, ' ');
const viewport = { width: 1680, height: 1064 };
const width = 1440;
const height = 810;

class UnverifiedProperty extends Error {}

async function selectProperty(page) {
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
        new RegExp('^' + RegExp.escape(designation) + '$', 'iu')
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

    let image = await page.screenshot({ clip });
    for (let i = 0; i < 8; i++) {
        await page.waitForTimeout(550);
        const next = await page.screenshot({ clip });
        if (image.equals(next)) {
            const scale = await readScale(page);
            return { src: 'data:image/png;base64,' + image.toString('base64'), scale };
        }

        image = next;
    }

    throw new Error('Kartbilden hann inte laddas färdigt.');
}

// Skillnaden med och utan turkos fyllning avgränsar de valda skiftena.
// Markörer får bara sättas på pixlar som har ändrats av markeringen.
async function prepareImages(frame, detail, plain, nearby, region) {
    return frame.evaluate(async ({ detail, plain, nearby, region }) => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d', { willReadFrequently: true });

        async function draw(src) {
            const image = new Image();
            image.src = src;
            await image.decode();
            canvas.width = image.width;
            canvas.height = image.height;
            context.drawImage(image, 0, 0);
        }

        const pixels = () => context.getImageData(0, 0, canvas.width, canvas.height);
        await draw(plain.src);
        const background = pixels().data;
        await draw(detail.src);
        const selected = pixels();
        const data = selected.data;
        detail.src = canvas.toDataURL('image/webp', 0.95);

        for (let i = 0; i < data.length; i += 4) {
            const green = data[i + 1] - background[i + 1];
            const blue = data[i + 2] - background[i + 2];
            const inside = data[i] <= background[i] && green > 8 && blue > 8;
            data[i] = data[i + 1] = data[i + 2] = 0;
            data[i + 3] = inside ? 255 : 0;
        }

        context.putImageData(selected, 0, 0);
        const mask = canvas.toDataURL();
        for (const map of [nearby, region]) {
            await draw(map.src);
            map.src = canvas.toDataURL('image/webp', 0.96);
        }

        return { detail, mask, nearby, region };
    }, { detail, plain, nearby, region });
}

async function main() {
    if (!/^.+ \d+:\d+$/u.test(designation ?? '')) {
        throw new Error('Ange kommun och fullständig fastighetsbeteckning.');
    }

    const executable = process.platform === 'linux'
        ? { executablePath: '/usr/bin/chromium' }
        : { channel: 'chrome' };
    const browser = await chromium.launch({
        ...executable,
        env: { HOME: require('node:os').tmpdir(), PATH: process.env.PATH },
    });

    try {
        const context = await browser.newContext({ viewport, locale: 'sv-SE', serviceWorkers: 'block' });
        await context.route('**/*', route => {
            const url = new URL(route.request().url());
            const allowed = url.protocol === 'https:' && url.hostname.endsWith('.lantmateriet.se');
            return allowed ? route.continue() : route.abort();
        });
        const page = await context.newPage();
        const waitForTiles = watchMap(page);
        await page.goto('https://minkarta.lantmateriet.se/', { waitUntil: 'domcontentloaded' });
        await page.getByRole('button', { name: 'Jag samtycker inte' }).click();
        await selectProperty(page);
        await setMap(page, true);
        const detail = await capture(page, waitForTiles);
        await page.getByRole('button', { name: /Dölj markerade områden/ }).click();
        const plain = await capture(page, waitForTiles);

        await page.getByRole('button', { name: 'Rensa sökning' }).click();
        await setMap(page, false);
        const localSteps = await zoomOut(page, Math.max(16, 2 * detail.scale.metresPerPixel));
        const nearby = await capture(page, waitForTiles);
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
        const images = await prepareImages(await context.newPage(), detail, plain, nearby, region);
        process.stdout.write(JSON.stringify(images));
    } finally {
        await browser.close();
    }
}

main().catch(error => {
    console.error(error.message);
    process.exitCode = error instanceof UnverifiedProperty ? 2 : 1;
});
