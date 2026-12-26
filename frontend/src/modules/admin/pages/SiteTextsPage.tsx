import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { IconArrowLeft, IconDeviceFloppy, IconEye, IconPencil } from '@tabler/icons-react';

import { ApiError } from '@/shared/api/apiFetch';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { siteImages, type ImageSlot } from '@/modules/content/config/siteImages';
import { siteFields, siteTextKeys, type SiteTexts, type TextKey } from '@/modules/content/config/siteTexts';
import { saveSiteTexts, siteTextsKey, useSiteTexts } from '@/modules/content/hooks/useSiteTexts';
import { UnsavedChangesDialog } from '@/modules/property/components/UnsavedChangesDialog';

import { AdminHelp } from '../components/AdminHelp';
import { SiteCanvas, type CanvasPage, type Selection } from '../components/SiteCanvas';
import { SiteInspector } from '../components/SiteInspector';
import { SiteTextFields } from '../components/SiteTextFields';
import { useAdminNotification } from '../hooks/useAdminNotification';
import { useSiteImages } from '../hooks/useSiteImages';

import './SiteTextsPage.css';

type Mode = 'Redigera' | 'Förhandsvisa' | 'Textlista';

export default function SiteTextsPage() {
    const { text, query } = useSiteTexts();
    const client = useQueryClient();
    const notify = useAdminNotification();
    const [page, setPage] = useState<CanvasPage>('Startsida');
    const [mode, setMode] = useState<Mode>('Redigera');
    const [selection, setSelection] = useState<Selection | null>(null);
    const [draft, setDraft] = useState<SiteTexts>({});
    const photos = useSiteImages();

    const changes = siteTextKeys.filter((key) => draft[key] !== undefined && draft[key] !== text(key));
    const slots = Object.keys(photos.images) as ImageSlot[];
    const changed = changes.length + slots.length;
    const invalid = changes.find((key) => !draft[key]?.trim());

    function clear() {
        setDraft({});
        photos.clear();
        setSelection(null);
    }

    const save = useMutation({
        mutationFn: saveSiteTexts,

        onSuccess: async (data) => {
            await client.cancelQueries({ queryKey: siteTextsKey });
            client.setQueryData(siteTextsKey, data);
            clear();
            notify('Ändringarna är publicerade på webbplatsen.');
        },
    });

    if (query.isPending) return <LoadingSpinner />;

    if (!query.data?.texts)
        return (
            <div>
                <p role="alert">Det gick inte att hämta sidans innehåll.</p>
                <button className="admin-button" onClick={() => void query.refetch()}>
                    Försök igen
                </button>
            </div>
        );

    const busy = save.isPending || photos.checking;
    const valueFor = (key: TextKey) => draft[key] ?? text(key);

    function update(key: TextKey, value: string) {
        setDraft({ ...draft, [key]: value });
        save.reset();
    }

    function select(next: Selection | null) {
        setSelection(next);
        photos.clearError();
        save.reset();
    }

    function switchMode(next: Mode) {
        select(null);
        setMode(next);
    }

    function publish() {
        if (busy || !changed || invalid) return;

        save.mutate({
            texts: Object.fromEntries(changes.map((key) => [key, draft[key]])),
            images: photos.images,
        });
    }

    return (
        <div className="site-studio">
            <div className="site-toolbar">
                <Link to="/admin" className="studio-back">
                    <IconArrowLeft size={18} aria-hidden="true" /> Admin
                </Link>

                {mode !== 'Textlista' && (
                    <select
                        aria-label="Välj sida"
                        value={page}
                        disabled={busy}
                        onChange={(event) => {
                            select(null);
                            setPage(event.target.value as CanvasPage);
                        }}
                    >
                        <option>Startsida</option>
                        <option>Om oss</option>
                        <option>Tjänster</option>
                        <option>Fastigheter</option>
                    </select>
                )}

                <div className="studio-modes" role="group" aria-label="Visningsläge">
                    {(['Redigera', 'Förhandsvisa', 'Textlista'] as const).map((name) => (
                        <button key={name} disabled={busy} aria-pressed={mode === name} onClick={() => switchMode(name)}>
                            {name === 'Redigera' && <IconPencil size={17} aria-hidden="true" />}
                            {name === 'Förhandsvisa' && <IconEye size={18} aria-hidden="true" />}
                            {name}
                        </button>
                    ))}
                </div>

                <AdminHelp topic="texts" />

                <div className="studio-publish">
                    {!!changed && (
                        <button
                            className="admin-button"
                            disabled={busy}
                            onClick={() => {
                                if (window.confirm('Ångra alla opublicerade ändringar på samtliga sidor?')) {
                                    clear();
                                    save.reset();
                                }
                            }}
                        >
                            Ångra alla
                        </button>
                    )}

                    <button
                        className="admin-button is-primary"
                        disabled={busy || !changed || !!invalid}
                        onClick={publish}
                    >
                        <IconDeviceFloppy size={18} aria-hidden="true" />
                        {save.isPending ? 'Sparar…' : 'Spara och publicera'}
                        {!!changed && ' (' + changed + ')'}
                    </button>
                </div>
            </div>

            <div className="studio-message">
                {invalid ? (
                    <p role="alert">Fyll i ”{siteFields[invalid].label}” under {siteFields[invalid].section}.</p>
                ) : save.isError ? (
                    <p role="alert">
                        {save.error instanceof ApiError && [401, 403, 419].includes(save.error.status ?? 0)
                            ? 'Sessionen har gått ut. Kopiera dina texter innan du loggar in igen.'
                            : save.error instanceof ApiError && save.error.status === 413
                              ? 'Uppladdningen är för stor. Välj mindre bildfiler.'
                              : 'Kunde inte publicera. Dina ändringar finns kvar. Försök igen.'}
                    </p>
                ) : (
                    <p>
                        {mode === 'Redigera' && 'Klicka på en text eller bild för att ändra den.'}
                        {mode === 'Förhandsvisa' && 'Förhandsvisning med dina ändringar. Länkar och formulär är avstängda.'}
                        {mode === 'Textlista' && 'Här finns även texter för filter och annonser. Alla ändringar publiceras samtidigt.'}
                    </p>
                )}
            </div>

            {mode === 'Textlista' ? (
                <div className="studio-list">
                    <SiteTextFields valueFor={valueFor} update={update} disabled={busy} />
                </div>
            ) : (
                <SiteCanvas
                    page={page}
                    texts={draft}
                    images={photos.images}
                    selection={selection}
                    onSelect={mode === 'Redigera' && !busy ? select : undefined}
                />
            )}

            {selection && (
                <SiteInspector
                    selection={selection}
                    photos={photos}
                    published={query.data.images}
                    valueFor={valueFor}
                    update={update}
                    changed={'text' in selection ? changes.includes(selection.text) : slots.includes(selection.image)}
                    undo={() => {
                        if ('text' in selection) update(selection.text, text(selection.text));
                        else photos.replace(selection.image, undefined);
                    }}
                    close={() => select(null)}
                    disabled={busy}
                />
            )}

            <UnsavedChangesDialog
                fields={[
                    ...changes.map((key) => siteFields[key].section + ' – ' + siteFields[key].label),
                    ...slots.map((slot) => siteImages[slot]),
                ]}
                mapDirty={false}
                imageDirty={false}
                documentDirty={false}
                disabled={false}
            />
        </div>
    );
}
