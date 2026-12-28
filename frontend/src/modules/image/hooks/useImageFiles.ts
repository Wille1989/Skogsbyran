import { useEffect, useReducer, useRef } from 'react';

import { imageReducer } from '../state/imageReducer.ts';
import {
    type EditableImage,
    type ImageAdjustments,
    type ImageChanges,
    type ImageDetails,
    type ImageFile,
    type NewImageFile,
    type UpdateImageInput,
} from '../types/types';

const DEFAULT_DETAILS: ImageDetails = {
    caption: '',
    altText: 'Bild på objekt',
};

const DEFAULT_ADJUSTMENTS: ImageAdjustments = {
    brightness: 1,
    saturation: 1,
    contrast: 1,
    gamma: 1,
};

function isNewImage(image: EditableImage): image is NewImageFile {
    return 'file' in image;
}

function buildUpdate(original: ImageFile, current: ImageFile): UpdateImageInput | null {
    const update: UpdateImageInput = { imageId: current.imageId };

    if (original.position !== current.position) {
        update.position = current.position;
    }

    if (original.isPrimary !== current.isPrimary) {
        update.isPrimary = current.isPrimary;
    }

    return Object.keys(update).length > 1 ? update : null;
}

export function useImageFiles() {
    const [images, dispatch] = useReducer(imageReducer, []);
    const initialImagesRef = useRef<ImageFile[]>([]);
    const previewUrlsRef = useRef<Set<string>>(new Set());

    useEffect(() => {
        const previewUrls = previewUrlsRef.current;

        return () => {
            previewUrls.forEach((url) => {
                URL.revokeObjectURL(url);
            });
        };
    }, []);

    function initializeImages(existingImages: ImageFile[]): void {
        previewUrlsRef.current.forEach((url) => {
            URL.revokeObjectURL(url);
        });

        previewUrlsRef.current.clear();
        initialImagesRef.current = existingImages;

        dispatch({
            type: 'INITIALIZE',
            images: existingImages,
        });
    }

    function addFiles(files: File[], descriptions?: string[]): void {
        const startPosition = images.length;

        const newImages: NewImageFile[] = files.map((file, index) => {
            const previewUrl = URL.createObjectURL(file);

            previewUrlsRef.current.add(previewUrl);

            return {
                uiId: crypto.randomUUID(),
                file,
                previewUrl,
                position: startPosition + index,
                isPrimary: false,

                details: {
                    ...DEFAULT_DETAILS,
                    altText: descriptions?.[index] ?? DEFAULT_DETAILS.altText,
                },

                adjustments: {
                    ...DEFAULT_ADJUSTMENTS,
                },
            };
        });

        dispatch({
            type: 'ADD',
            images: newImages,
        });
    }

    function removeImage(index: number): void {
        const image = images[index];

        if (!image) return;

        if (isNewImage(image)) {
            URL.revokeObjectURL(image.previewUrl);
            previewUrlsRef.current.delete(image.previewUrl);
        }

        dispatch({
            type: 'REMOVE',
            index,
        });
    }

    function imageSaved(image: ImageFile): void {
        dispatch({ type: 'IMAGE_SAVED', image });
    }

    function buildChanges(): ImageChanges {
        const newImages = images.filter(isNewImage);
        const remaining = new Map(initialImagesRef.current.map((image) => [image.imageId, image]));

        // Metadata is saved directly in the image dialog. Only compare order and cover here.
        const updatedImages = images.flatMap((image) => {
            if (isNewImage(image)) return [];

            const original = remaining.get(image.imageId);

            if (!original) return [];

            remaining.delete(image.imageId);

            const update = buildUpdate(original, image);

            return update ? [update] : [];
        });

        return { newImages, updatedImages, removedImageIds: [...remaining.keys()] };
    }

    function reorderImages(from: number, to: number): void {
        dispatch({
            type: 'REORDER',
            from,
            to,
        });
    }

    function setPrimaryImage(index: number): void {
        dispatch({
            type: 'SET_PRIMARY',
            index,
        });
    }

    return {
        images,
        initializeImages,
        addFiles,
        removeImage,
        imageSaved,
        reorderImages,
        setPrimaryImage,
        buildChanges,
    };
}
