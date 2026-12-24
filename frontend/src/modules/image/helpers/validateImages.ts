import { ApiError } from '@/shared/api/apiFetch';
import type { NewImageFile } from '../types/types';

export const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];

export async function validateImages(images: NewImageFile[]): Promise<void> {
    const errors: Record<string, string[]> = {};

    // Decode one file at a time to avoid holding many large photos in memory.
    for (const { file, previewUrl } of images) {
        if (file.size > 20 * 1024 * 1024) {
            errors[file.name] = ['Bilden får vara högst 20 MB.'];
        } else if (!imageTypes.includes(file.type)) {
            errors[file.name] = ['Välj en JPG-, PNG- eller WebP-bild.'];
        } else {
            const image = new Image();

            image.src = previewUrl;

            try {
                await image.decode();

                if (image.naturalWidth > 6000 || image.naturalHeight > 6000) {
                    errors[file.name] = ['Bilden får vara högst 6 000 pixlar på varje sida.'];
                }
            } catch {
                errors[file.name] = ['Bilden kunde inte läsas. Välj en annan fil.'];
            }
        }
    }

    if (Object.keys(errors).length) {
        throw new ApiError('Kontrollera bilderna.', 422, { errors });
    }
}
