import { baseURL } from '@/shared/config/baseURL';
import { ApiError, apiFetch } from '@/shared/api/apiFetch';
import { type ResponseGetProperty, type ResponseGetProperties } from '@/modules/property/types/types';

import { type CreatePropertyInput } from '../types/types';

import { validatePropertyMap } from '@/modules/location/map/helpers/validatePropertyMap';

export function getById(propertyId: string): Promise<ResponseGetProperty> {
    return apiFetch<ResponseGetProperty>(`${baseURL}/property/${propertyId}`, {
        method: 'GET',
    }).then((response) => {
        validatePropertyMap(response.property);

        return response;
    });
}

export function getAll(): Promise<ResponseGetProperties> {
    return apiFetch<ResponseGetProperties>(`${baseURL}/properties`, {
        method: 'GET',
        credentials: 'omit',
    });
}

export function create(
    input: Pick<CreatePropertyInput, 'details' | 'areas' | 'location'>
): Promise<ResponseGetProperty> {
    const formData = new FormData();

    formData.append('details', JSON.stringify(input.details));

    formData.append('areas', JSON.stringify(input.areas));

    if (input.location) formData.append('location', JSON.stringify(input.location));

    return apiFetch<ResponseGetProperty>(`${baseURL}/property`, {
        method: 'POST',
        body: formData,
    });
}

export async function remove(propertyId: string): Promise<string | null> {
    try {
        await apiFetch<void>(`${baseURL}/property/${propertyId}`, { method: 'DELETE' });

        return null;
    } catch (error) {
        // The property is already hidden and the server will retry the cleanup.
        if (
            error instanceof ApiError &&
            error.status === 500 &&
            error.details !== null &&
            typeof error.details === 'object' &&
            'code' in error.details &&
            error.details.code === 'deletion_pending'
        ) {
            return error.message;
        }

        throw error;
    }
}

export function getAdminProperties(): Promise<ResponseGetProperties> {
    return apiFetch<ResponseGetProperties>(`${baseURL}/admin/properties`);
}
