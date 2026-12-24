import { useQuery } from '@tanstack/react-query';

import { apiFetch } from '@/shared/api/apiFetch';
import { baseURL } from '@/shared/config/baseURL';

import { siteFields, type SiteTexts, type TextKey } from '../config/siteTexts';

export const siteTextsKey = ['site-texts'] as const;

type TextResponse = { texts: SiteTexts };

export function useSiteTexts() {
    const query = useQuery({
        queryKey: siteTextsKey,
        queryFn: ({ signal }) =>
            apiFetch<TextResponse>(baseURL + '/site-texts', { credentials: 'omit', signal }),
        staleTime: 30_000,
        retry: 1,
    });

    const text = (key: TextKey) => query.data?.texts?.[key] ?? siteFields[key].initial;

    return { text, query };
}

export function saveSiteTexts(texts: SiteTexts) {
    return apiFetch<TextResponse>(baseURL + '/site-texts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texts }),
    });
}
