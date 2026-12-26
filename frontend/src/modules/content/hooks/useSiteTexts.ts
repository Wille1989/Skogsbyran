import { createContext, useContext, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';

import { apiFetch } from '@/shared/api/apiFetch';
import { baseURL } from '@/shared/config/baseURL';

import { siteFields, type SiteTexts, type TextKey } from '../config/siteTexts';
import type { ImageDraft, ImageSlot, PublishedImages } from '../config/siteImages';

export const siteTextsKey = ['site-texts'] as const;

type TextResponse = { texts: SiteTexts; images?: PublishedImages };

export const SitePreview = createContext<{
    texts: SiteTexts;
    images: ImageDraft;
    renderText?: (key: TextKey, value: string, inControl: boolean) => ReactNode;
    editImage?: (slot: ImageSlot) => void;
    selectedImage?: ImageSlot;
} | null>(null);

export function useSiteTexts() {
    const preview = useContext(SitePreview);
    const query = useQuery({
        queryKey: siteTextsKey,
        queryFn: ({ signal }) =>
            apiFetch<TextResponse>(baseURL + '/site-texts', { credentials: 'omit', signal }),
        staleTime: 30_000,
        retry: 1,
    });

    const text = (key: TextKey) =>
        preview?.texts[key] ?? query.data?.texts?.[key] ?? siteFields[key].initial;

    function copy(key: TextKey, mode?: 'trimEnd' | 'control') {
        const value = mode === 'trimEnd' ? text(key).trimEnd() : text(key);

        return preview?.renderText?.(key, value, mode === 'control') ?? value;
    }

    return { text, copy, query, preview };
}

export function saveSiteTexts({ texts, images }: { texts: SiteTexts; images: ImageDraft }) {
    if (!Object.keys(images).length) {
        return apiFetch<TextResponse>(baseURL + '/site-texts', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ texts }),
        });
    }

    // PHP reads multipart files on POST. Laravel routes the request to the same PATCH action.
    const body = new FormData();
    body.set('_method', 'PATCH');

    for (const [key, value] of Object.entries(texts)) {
        body.set('texts[' + key + ']', value);
    }

    for (const [slot, image] of Object.entries(images)) {
        if (image) body.set('images[' + slot + ']', image.file);
        else body.append('resets[]', slot);
    }

    return apiFetch<TextResponse>(baseURL + '/site-texts', { method: 'POST', body });
}
