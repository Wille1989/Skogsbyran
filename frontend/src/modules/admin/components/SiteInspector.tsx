import { useRef } from 'react';
import { IconPhotoEdit, IconX } from '@tabler/icons-react';

import { siteImages, type PublishedImages } from '@/modules/content/config/siteImages';
import { siteFields, type TextKey } from '@/modules/content/config/siteTexts';
import { imageTypes } from '@/modules/image/helpers/validateImages';

import type { useSiteImages } from '../hooks/useSiteImages';
import type { Selection } from './SiteCanvas';

type Props = {
    selection: Selection;
    photos: ReturnType<typeof useSiteImages>;
    published?: PublishedImages;
    valueFor: (key: TextKey) => string;
    update: (key: TextKey, value: string) => void;
    undo: () => void;
    changed: boolean;
    close: () => void;
    disabled: boolean;
};

export function SiteInspector({
    selection, photos, published, valueFor, update, undo, changed, close, disabled,
}: Props) {
    const input = useRef<HTMLInputElement>(null);
    const slot = 'image' in selection ? selection.image : null;
    const key = 'text' in selection ? selection.text : null;
    const Control = key && siteFields[key].limit > 100 ? 'textarea' : 'input';

    return (
        <fieldset className="site-inspector" disabled={disabled} aria-label="Redigera markerat innehåll">
            {key && (
                <label>
                    <span>
                        {siteFields[key].label}
                        <small>{valueFor(key).length} / {siteFields[key].limit}</small>
                    </span>
                    <Control
                        key={key}
                        autoFocus
                        rows={3}
                        maxLength={siteFields[key].limit}
                        value={valueFor(key)}
                        onChange={(event) => update(key, event.target.value)}
                    />
                </label>
            )}

            {slot && (
                <>
                    <div className="site-image-info">
                        <strong>{siteImages[slot]}</strong>
                        <small>
                            {photos.checking ? 'Kontrollerar bilden…'
                                : photos.images[slot] === null ? 'Originalbild vald'
                                : photos.images[slot]?.file.name ?? 'JPG, PNG eller WebP · Högst 20 MB och 6 000 px per sida'}
                        </small>
                        {photos.error && <small role="alert">{photos.error}</small>}
                    </div>

                    <input
                        ref={input}
                        hidden
                        type="file"
                        accept={imageTypes.join(',')}
                        onChange={(event) => {
                            const file = event.target.files?.[0];
                            event.target.value = '';
                            if (file) void photos.choose(slot, file);
                        }}
                    />

                    <button className="admin-button is-primary" onClick={() => input.current?.click()} autoFocus>
                        <IconPhotoEdit size={20} aria-hidden="true" />
                        Välj ny bild
                    </button>

                    {published?.[slot] && photos.images[slot] !== null && (
                        <button className="admin-button" onClick={() => photos.replace(slot, null)}>
                            Använd originalbild
                        </button>
                    )}
                </>
            )}

            {changed && <button className="admin-button" onClick={undo}>Ångra</button>}

            <button className="admin-button" onClick={close}>
                <IconX size={17} aria-hidden="true" /> Klar
            </button>
        </fieldset>
    );
}
