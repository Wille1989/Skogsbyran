import type { MapImages, MapSheet } from '../api/mapImages';

type Pin = { x: number; y: number };

export async function loadMapImages(data: MapImages) {
    async function decode<T extends MapSheet>(sheet: T) {
        const image = new Image();
        image.src = sheet.src;
        await image.decode();
        return { ...sheet, image };
    }

    const detail = await decode(data.detail);
    const background = new Image();
    background.src = data.background;
    await background.decode();

    // Jämför samma flygbild med och utan den turkosa markeringen.
    const canvas = document.createElement('canvas');
    const { width, height } = detail.image;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(background, 0, 0);
    const plain = ctx.getImageData(0, 0, width, height).data;
    ctx.drawImage(detail.image, 0, 0);
    const selected = ctx.getImageData(0, 0, width, height).data;

    // Mitt i den största helt markerade kvadraten hamnar vi innanför ett skifte,
    // även om utsnittets mitt ligger i mellanrummet mellan två skiften.
    const sizes = new Uint16Array(width * height);
    let largest = 0;
    let pin: Pin | null = null;

    for (let y = 1; y < height; y++) {
        for (let x = 1; x < width; x++) {
            const index = y * width + x;
            const offset = index * 4;
            const red = selected[offset] - plain[offset];
            const green = selected[offset + 1] - plain[offset + 1];
            const blue = selected[offset + 2] - plain[offset + 2];
            if (red > 3 || green < 9 || blue < 9) continue;

            const size = 1 + Math.min(sizes[index - 1], sizes[index - width], sizes[index - width - 1]);
            sizes[index] = size;

            if (size > largest) {
                largest = size;
                pin = { x: x + 1 - size / 2, y: y + 1 - size / 2 };
            }
        }
    }

    if (!pin || largest < 10) {
        throw new Error('Vi kunde inte bekräfta ett markerat skifte. Kontrollera fastighetsbeteckningen.');
    }

    // Tillåt bara klick med marginal till gränsen.
    function accepts({ x, y }: Pin) {
        const right = Math.floor(x) + 2;
        const bottom = Math.floor(y) + 2;
        return right < width && bottom < height && sizes[bottom * width + right] >= 5;
    }

    return {
        pin,
        accepts,
        detail,
        nearby: await decode(data.nearby),
        region: await decode(data.region),
    };
}

export type LoadedMaps = Awaited<ReturnType<typeof loadMapImages>>;

function drawPin(ctx: CanvasRenderingContext2D, point: Pin, label: boolean) {
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.shadowColor = '#28160877';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = '#d72417';
    ctx.strokeStyle = '#fff';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    const path = new Path2D('M0 0 C-4 -10 -25 -26 -25 -43 A25 25 0 1 1 25 -43 C25 -26 4 -10 0 0Z');
    ctx.fill(path);
    ctx.stroke(path);
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(0, -43, 10, 0, Math.PI * 2);
    ctx.fill();

    if (label) {
        ctx.beginPath();
        ctx.roundRect(-87, -124, 174, 44, 9);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#201d1b';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Fastigheten', 0, -94);
    }

    ctx.restore();
}

export function composeMaps(maps: LoadedMaps, pin: Pin, designation: string) {
    return [maps.detail, maps.nearby, maps.region].map((sheet, index) => {
        const title = ['Fastighetsgränser', 'Närområde', 'Översikt'][index];
        const { image, scale } = sheet;
        const canvas = document.createElement('canvas');
        const { width, height } = image;
        canvas.width = width;
        canvas.height = height + 96;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, width, canvas.height);
        ctx.drawImage(image, 0, 0);

        if ('factor' in sheet && typeof sheet.factor === 'number') {
            drawPin(ctx, {
                x: width / 2 + (pin.x - width / 2) / sheet.factor,
                y: height / 2 + (pin.y - height / 2) / sheet.factor,
            }, index === 2);
        }

        ctx.fillStyle = '#173b32';
        ctx.fillRect(0, height, width, 3);
        ctx.font = 'bold 23px Arial';
        ctx.fillText(designation + '   ·   ' + title, 26, height + 40, 590);
        ctx.font = '16px Arial';
        const note = index === 0
            ? 'Gränserna är ungefärliga och saknar juridisk verkan.'
            : 'Markören visar fastighetens ungefärliga läge.';
        ctx.fillText(note, 26, height + 69);
        ctx.textAlign = 'right';
        ctx.fillText('Datakälla Lantmäteriets Min karta · ©Lantmäteriet', width - 26, height + 40);
        ctx.fillText('Bearbetad kartbild · CC BY 4.0', width - 26, height + 67);
        ctx.textAlign = 'center';
        ctx.font = 'bold 17px Arial';
        ctx.fillText(scale.label, width / 2, height + 49);
        const start = (width - scale.pixels) / 2;
        ctx.fillRect(start, height + 57, scale.pixels, 3);
        ctx.fillRect(start, height + 42, 2, 16);
        ctx.fillRect(start + scale.pixels - 2, height + 42, 2, 16);

        return { canvas, title };
    });
}
