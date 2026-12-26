import type { ComponentProps } from 'react';

import { siteImages, type ImageSlot } from '../config/siteImages';
import { useSiteTexts } from '../hooks/useSiteTexts';

type Props = ComponentProps<'img'> & { imageKey: ImageSlot };

export function SiteImage({ imageKey, src, srcSet, ...props }: Props) {
    const { query, preview } = useSiteTexts();
    const draft = preview?.images[imageKey];
    const published = query.data?.images?.[imageKey];
    const edit = preview?.editImage;

    if (draft) {
        src = draft.url;
        srcSet = undefined;
    } else if (draft !== null && published) {
        src = published.large;
        srcSet = published.thumb + ' 300w, ' + published.medium + ' 800w, ' + published.large + ' 1600w';
    }

    return (
        <img
            {...props}
            src={src}
            srcSet={srcSet}
            {...(edit && {
                role: 'button',
                tabIndex: 0,
                'data-edit-image': imageKey,
                'data-chosen': preview.selectedImage === imageKey || undefined,
                'aria-label': 'Byt bild – ' + siteImages[imageKey],
                onClick: () => edit(imageKey),
                onKeyDown: (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        edit(imageKey);
                    }
                },
            })}
        />
    );
}
