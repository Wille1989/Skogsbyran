import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateImages } from '../api/api.ts';

import { propertyQueryKeys } from '@/modules/property/api/queryKeys.ts';
import type { ResponseGetProperty } from '@/modules/property/types/types';

export function useUpdateImagesMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateImages,

        onSuccess: async (images, { propertyId }) => {
            await queryClient.cancelQueries({ queryKey: propertyQueryKeys.byId(propertyId) });

            queryClient.setQueryData<ResponseGetProperty>(
                propertyQueryKeys.byId(propertyId),
                (current) => current && { ...current, property: { ...current.property, images } }
            );

            await Promise.all([
                queryClient.invalidateQueries({ queryKey: propertyQueryKeys.publicById(propertyId) }),
                queryClient.invalidateQueries({ queryKey: propertyQueryKeys.all }),
            ]);
        },
    });
}
