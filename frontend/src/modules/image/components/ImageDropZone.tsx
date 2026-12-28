import { useRef } from 'react';
import { IconPlus } from '@tabler/icons-react';

import { AdminHelp } from '@/modules/admin/components/AdminHelp';
import { useImageFiles } from '../hooks/useImageFiles';
import { useFileDropContainer } from '../hooks/useFileDropContainer';
import { imageTypes } from '../helpers/validateImages';

import { ImageItem } from './ImageItem';
import { MapImages } from './MapImages';

import './ImageDropZone.css';

type DropZoneProps = {
    imageFiles: ReturnType<typeof useImageFiles>;
    onEditExistingImage?: (imageId: string) => void;
};

export function ImageDropZone({ imageFiles, onEditExistingImage }: DropZoneProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    const { images, addFiles, reorderImages, removeImage, setPrimaryImage } = imageFiles;

    const {
        onDragLeaveDeactivate,
        onDragOverActivate,
        onDropFiles,
        onDragStart,
        onDragEnd,
        onDragOver,
        onDrop,
    } = useFileDropContainer(addFiles, reorderImages);

    return (
        <div className="form-field-image">
            <div className="admin-card-heading">
                <div>
                    <h2>
                        Bilder
                        <AdminHelp topic="images" />
                    </h2>

                    <p>
                        Lägg till foton och skärmdumpar av kartan här. Dra bilderna för att ändra ordningen.
                        Välj omslagsbild med knappen på bilden. JPG, PNG eller WebP, högst 20 MB och
                        6 000 pixlar per sida.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-button is-primary"
                    onClick={() => inputRef.current?.click()}
                >
                    <IconPlus size={18} />
                    Lägg till bilder
                </button>
            </div>

            <MapImages addFiles={addFiles} />

            <input
                ref={inputRef}
                type="file"
                accept={imageTypes.join(',')}
                multiple
                hidden
                aria-label="Välj bilder"
                onChange={(event) => {
                    addFiles(Array.from(event.target.files ?? []));
                    event.target.value = '';
                }}
            />

            <div
                className="drop-zone"
                onDragLeave={onDragLeaveDeactivate}
                onDragOver={onDragOverActivate}
                onDrop={onDropFiles}
                onDragEnd={onDragEnd}
            >
                <p className="drop-zone-placeholder">
                    Dra och släpp bilder här, eller välj Lägg till bilder.
                </p>

                <div className="image-preview-container">
                    {images.map((image, index) => {
                        const imageKey = 'file' in image ? image.uiId : image.imageId;

                        return (
                            <ImageItem
                                key={imageKey}
                                image={image}
                                index={index}
                                onRemove={removeImage}
                                onSetPrimary={setPrimaryImage}
                                onEdit={onEditExistingImage}
                                onDragStart={onDragStart}
                                onDragOver={onDragOver}
                                onDrop={onDrop}
                            />
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
