import { createPortal } from 'react-dom';

import { AdminHelp } from '@/modules/admin/components/AdminHelp';
import './ImageEditDialog.css';

import { useEffect, useRef, useId } from 'react';

import { ImageForm } from './ImageForm';
import { useUpdateImagesMutation } from '../hooks/mutations.ts';
import { type ImageFile, type ImageFormValues } from '../types/types.ts';

type ImageEditDialogProps = {
    propertyId: string;
    image: ImageFile;
    onSaved: (image: ImageFile) => void;
    onClose: () => void;
};

export function ImageEditDialog({ propertyId, image, onSaved, onClose }: ImageEditDialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        const previousFocus = document.activeElement;
        const overflow = document.body.style.overflow;

        dialog?.showModal();
        document.body.style.overflow = 'hidden';

        return () => {
            dialog?.close();
            document.body.style.overflow = overflow;

            if (previousFocus instanceof HTMLElement) previousFocus.focus();
        };
    }, []);

    const dialogTitleId = useId();
    const updateImages = useUpdateImagesMutation();

    const initialValues = { ...image.details, ...image.adjustments };

    const handleSubmit = (values: ImageFormValues): void => {
        const changed = Object.entries(values).filter(
            ([key, value]) => initialValues[key as keyof ImageFormValues] !== value
        );

        if (!changed.length) return onClose();

        const { caption, altText, ...adjustments } =
            Object.fromEntries(changed) as Partial<ImageFormValues>;

        updateImages.mutate(
            {
                propertyId,
                images: [{ imageId: image.imageId, details: { caption, altText }, adjustments }],
            },
            {
                onSuccess: (images) => {
                    const saved = images.find((item) => item.imageId === image.imageId);

                    if (saved) onSaved(saved);
                    onClose();
                },
            }
        );
    };

    return createPortal(
        <dialog
            ref={dialogRef}
            className="image-edit-dialog"
            aria-labelledby={dialogTitleId}
            onCancel={(event) => {
                event.preventDefault();

                if (!updateImages.isPending) onClose();
            }}
        >
            <header className="image-edit-header">
                <h2 id={dialogTitleId}>
                    Redigera bild
                    <AdminHelp topic="imageEdit" />
                </h2>

                <button
                    type="button"
                    className="image-edit-close"
                    autoFocus
                    disabled={updateImages.isPending}
                    onClick={onClose}
                    aria-label="Stäng bildredigering"
                >
                    ×
                </button>
            </header>

            <ImageForm
                imageUrl={image.urls.large}
                initialValues={initialValues}
                onSubmit={handleSubmit}
            />

            {updateImages.error instanceof Error && (
                <p className="form-error" role="alert">
                    {updateImages.error.message}
                </p>
            )}

            <div className="form-actions">
                <button
                    type="reset"
                    form="image-form"
                    className="image-edit-reset"
                    disabled={updateImages.isPending}
                >
                    Ångra ändringar
                </button>

                <button
                    type="submit"
                    form="image-form"
                    className="form-submit"
                    disabled={updateImages.isPending}
                >
                    {updateImages.isPending ? 'Sparar...' : 'Spara bild'}
                </button>
            </div>
        </dialog>,

        document.body
    );
}
