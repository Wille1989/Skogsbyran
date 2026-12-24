import { useQuery } from '@tanstack/react-query';

import { ApiError } from '@/shared/api/apiFetch';
import { propertyQueryKeys } from '../api/queryKeys';
import { getAll, getById, getAdminProperties } from '../api/api';

import { type ResponseGetProperty } from '@/modules/property/types/types';

export function usePropertiesQuery() {
    return useQuery({
        queryKey: propertyQueryKeys.all,
        queryFn: getAll,
        staleTime: 10_000,
    });
}

export function useAdminPropertiesQuery() {
    return useQuery({ queryKey: [...propertyQueryKeys.all, 'admin'], queryFn: getAdminProperties });
}

export function usePropertyByIdQuery(propertyId: string, view: 'admin' | 'public' = 'admin') {
    const isPublic = view === 'public';

    return useQuery<ResponseGetProperty>({
        queryKey: isPublic ? propertyQueryKeys.publicById(propertyId) : propertyQueryKeys.byId(propertyId),
        staleTime: isPublic ? 10_000 : 0,
        gcTime: isPublic ? undefined : 0,
        refetchOnMount: isPublic ? true : 'always',
        retry: (count, error) => count < 2 && !propertyUnavailable(error),
        queryFn: () => getById(propertyId),
        enabled: propertyId.length > 0,
    });
}

export function propertyUnavailable(error: Error | null) {
    return error instanceof ApiError && [401, 403, 404, 410].includes(error.status ?? 0);
}
