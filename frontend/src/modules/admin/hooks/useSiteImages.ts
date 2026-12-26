import { useEffect, useRef, useState } from 'react';

import type { ImageDraft, ImageSlot } from '@/modules/content/config/siteImages';
import { imageError } from '@/modules/image/helpers/validateImages';

export function useSiteImages() {
    const [images, setImages] = useState<ImageDraft>({});
    const [checking, setChecking] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const urls = useRef(new Set<string>());

    useEffect(() => {
        const active = urls.current;

        return () => {
            active.forEach((url) => URL.revokeObjectURL(url));
            active.clear();
        };
    }, []);

    function replace(slot: ImageSlot, value: ImageDraft[ImageSlot]) {
        const previous = images[slot];
        if (previous) {
            URL.revokeObjectURL(previous.url);
            urls.current.delete(previous.url);
        }

        const next = { ...images };
        if (value === undefined) delete next[slot];
        else next[slot] = value;

        setError(null);
        setImages(next);
    }

    async function choose(slot: ImageSlot, file: File) {
        const url = URL.createObjectURL(file);
        urls.current.add(url);
        setChecking(true);
        const message = await imageError(file, url);

        if (!urls.current.has(url)) return;

        if (message) {
            URL.revokeObjectURL(url);
            urls.current.delete(url);
            setError(message);
        } else {
            replace(slot, { file, url });
        }

        setChecking(false);
    }

    function clear() {
        urls.current.forEach((url) => URL.revokeObjectURL(url));
        urls.current.clear();
        setImages({});
        setError(null);
    }

    return { images, checking, error, choose, replace, clear, clearError: () => setError(null) };
}
