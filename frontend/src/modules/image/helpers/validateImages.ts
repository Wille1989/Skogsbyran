import { ApiError } from '@/shared/api/apiFetch';
import type { NewImageFile } from '../types/types';

export const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];

export async function imageError(file: File, previewUrl: string): Promise<string | null> {
    if (file.size > 20 * 1024 * 1024) return 'Bilden får vara högst 20 MB.';
    if (!imageTypes.includes(file.type)) return 'Välj en JPG-, PNG- eller WebP-bild.';

    const image = new Image();
    image.src = previewUrl;

    try {
        await image.decode();
    } catch {
        return 'Bilden kunde inte läsas. Välj en annan fil.';
    }

    if (image.naturalWidth > 6000 || image.naturalHeight > 6000) {
        return 'Bilden får vara högst 6 000 pixlar på varje sida.';
    }

    return null;
}

export async function validateImages(images: NewImageFile[]): Promise<void> {
    const errors: Record<string, string[]> = {};

    // Decode one file at a time to avoid holding many large photos in memory.
    for (const { file, previewUrl } of images) {
        const error = await imageError(file, previewUrl);
        if (error) errors[file.name] = [error];
    }

    if (Object.keys(errors).length) {
        throw new ApiError('Kontrollera bilderna.', 422, { errors });
    }
}
