import { useMutation, useQueryClient } from '@tanstack/react-query';

import { patchDetails } from '../details/api/api';

import { deleteDocument, updateDocumentTitle, uploadDocument } from '@/modules/document/api/api';
import { deleteImages, updateImages } from '@/modules/image/api/api';
import { updateLocation } from '@/modules/location/api/api';
import { createArea, deleteArea, updateArea } from '@/modules/location/map/api/api';
import type {
    ResponseProperty,
    ResponseGetProperty,
    ResponseGetProperties,
} from '@/modules/property/types/types';
import type { PropertyArea } from '@/modules/location/map/types/types';

import { addImageUpload, runSaveSteps, type SaveStep } from '../services/saveProgress';
import { getById, remove } from '../api/api';
import { propertyQueryKeys } from '../api/queryKeys';
import {
    areaChanges,
    changedDetails,
    changedLocationPayload,
    documentChanges,
    type EditPropertyInput,
} from '../helpers/editDrafts';

function hasObjectKeys(value: object): boolean {
    return Object.keys(value).length > 0;
}

export function useDeletePropertyMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: remove,
        retry: false,

        onSuccess: async (_data, propertyId) => {
            await queryClient.cancelQueries({ queryKey: propertyQueryKeys.byId(propertyId) });
            await queryClient.cancelQueries({ queryKey: propertyQueryKeys.all });
            queryClient.removeQueries({ queryKey: propertyQueryKeys.byId(propertyId) });

            queryClient.setQueriesData<ResponseGetProperties>(
                { queryKey: propertyQueryKeys.all },
                (current) =>
                    current
                        ? {
                              ...current,

                              properties: current.properties.filter(
                                  (property) => property.propertyId !== propertyId
                              ),
                          }
                        : current
            );

            void queryClient.invalidateQueries({ queryKey: propertyQueryKeys.all });
            void queryClient.invalidateQueries({ queryKey: ['activity'] });
            void queryClient.invalidateQueries({ queryKey: ['analytics'] });
        },
    });
}

export function useSavePropertyChangesMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        retry: false,

        mutationFn: async (input: EditPropertyInput): Promise<ResponseProperty> => {
            const detailsPatch = changedDetails(input.initialDetails, input.details);
            const locationPatch = changedLocationPayload(input.initialLocation, input.location);
            const areas = areaChanges(input.initialAreas, input.areas);
            const documents = documentChanges(input.documents);

            // Keep acknowledged Area writes as the baseline if a later request fails.
            // The page retains its draft, including the ID returned for a newly created area.
            const rememberArea = (areaId: string, saved?: PropertyArea): void => {
                queryClient.setQueryData<ResponseGetProperty>(
                    propertyQueryKeys.byId(input.propertyId),
                    (current) => {
                        if (!current) return current;

                        const storedAreas = current.property.areas;
                        let nextAreas = storedAreas.filter((area) => area.id !== areaId);

                        if (saved) {
                            nextAreas = storedAreas.some((area) => area.id === areaId)
                                ? storedAreas.map((area) => (area.id === areaId ? saved : area))
                                : [...storedAreas, saved];
                        }

                        return { ...current, property: { ...current.property, areas: nextAreas } };
                    }
                );
            };

            const steps: SaveStep[] = [];

            const add = (phase: SaveStep['phase'], title: string, run: SaveStep['run']) =>
                steps.push({ phase, title, run });

            addImageUpload(steps, input.imageChanges.newImages, () => input.propertyId);

            if (input.imageChanges.updatedImages.length) {
                const updates = input.imageChanges.updatedImages;

                const changes = [
                    updates.some((image) => image.position !== undefined) ? 'bildordning' : '',
                    updates.some((image) => image.isPrimary !== undefined) ? 'huvudbild' : '',
                ].filter(Boolean);

                add('images', 'Sparar bildändringar', (report) => {
                    report(0, changes.join(' · '));

                    return updateImages({ propertyId: input.propertyId, images: updates });
                });
            }

            if (locationPatch)
                add('location', 'Sparar adress och kartpunkter', () =>
                    updateLocation(input.propertyId, locationPatch)
                );

            for (const areaId of areas.removedAreaIds)
                add('areas', 'Tar bort kartområde', async () => {
                    await deleteArea(input.propertyId, areaId);
                    rememberArea(areaId);
                });

            for (const area of areas.updatedAreas)
                add('areas', 'Uppdaterar kartområde', async () => {
                    const saved = await updateArea(input.propertyId, area.areaId, area.payload);

                    rememberArea(saved.id, saved);
                });

            for (const area of areas.createdAreas)
                add('areas', 'Sparar nytt kartområde', async () => {
                    const saved = await createArea(input.propertyId, area.payload);

                    input.onAreaCreated?.(area.draft, saved);
                    rememberArea(saved.id, saved);
                });

            for (const document of documents.renamedDocuments)
                add('documents', 'Sparar dokumentnamn', () =>
                    updateDocumentTitle(input.propertyId, document.documentId, document.title)
                );

            for (const [index, document] of input.pendingDocuments.entries())
                add(
                    'documents',
                    'Laddar upp dokument ' + (index + 1) + ' av ' + input.pendingDocuments.length,
                    () => uploadDocument(input.propertyId, document.file, document.title)
                );

            if (hasObjectKeys(detailsPatch))
                add('details', 'Sparar fastighetsinformation', () =>
                    patchDetails(input.propertyId, detailsPatch)
                );

            // Only remove originals after replacements and other changes have been accepted.
            for (const documentId of documents.removedDocumentIds)
                add('documents', 'Tar bort dokument', () =>
                    deleteDocument(input.propertyId, documentId)
                );

            if (input.imageChanges.removedImageIds.length)
                add('images', 'Tar bort ' + input.imageChanges.removedImageIds.length + ' bilder', () =>
                    deleteImages({
                        propertyId: input.propertyId,
                        imageIds: input.imageChanges.removedImageIds,
                    })
                );

            let refreshed: ResponseProperty | undefined;

            steps.push({
                phase: 'finalizing',
                title: 'Kontrollerar de sparade ändringarna',
                write: false,

                run: async () => {
                    refreshed = (await getById(input.propertyId)).property;

                    if (refreshed?.propertyId !== input.propertyId)
                        throw new Error('Unexpected property response');
                },
            });

            await runSaveSteps(
                steps,
                input.onProgress,
                'Ändringarna är sparade',
                () => input.propertyId
            );

            return refreshed!;
        },

        onSuccess: async (property, variables) => {
            await queryClient.cancelQueries({ queryKey: propertyQueryKeys.byId(variables.propertyId) });
            queryClient.setQueryData(propertyQueryKeys.byId(variables.propertyId), { property });

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: propertyQueryKeys.publicById(variables.propertyId),
                }),
                queryClient.invalidateQueries({
                    queryKey: propertyQueryKeys.all,
                }),
            ]);
        },
    });
}
