import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ApiError } from '@/shared/api/apiFetch';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { sections, siteFields, siteTextKeys, type SiteTexts } from '@/modules/content/config/siteTexts';
import { saveSiteTexts, siteTextsKey, useSiteTexts } from '@/modules/content/hooks/useSiteTexts';
import { UnsavedChangesDialog } from '@/modules/property/components/UnsavedChangesDialog';

import { useAdminNotification } from '../hooks/useAdminNotification';

import './SiteTextsPage.css';

export default function SiteTextsPage() {
    const { text, query } = useSiteTexts();
    const client = useQueryClient();
    const notify = useAdminNotification();
    const [section, setSection] = useState<(typeof sections)[number]>(sections[0]);
    const [draft, setDraft] = useState<SiteTexts>({});

    const changes = siteTextKeys.filter((key) => draft[key] !== undefined && draft[key] !== text(key));
    const invalid = changes.find((key) => !draft[key]?.trim());

    const save = useMutation({
        mutationFn: saveSiteTexts,

        onSuccess: async (data) => {
            await client.cancelQueries({ queryKey: siteTextsKey });
            client.setQueryData(siteTextsKey, data);
            setDraft({});
            notify('Texterna är sparade och syns nu på webbplatsen.');
        },
    });

    if (query.isPending) return <LoadingSpinner />;

    if (!query.data?.texts)
        return (
            <div>
                <p role="alert">Det gick inte att hämta sidtexterna.</p>

                <button className="admin-button" onClick={() => void query.refetch()}>
                    Försök igen
                </button>
            </div>
        );

    return (
        <form
            className="site-editor"
            onSubmit={(event) => {
                event.preventDefault();

                if (!save.isPending && changes.length && !invalid) {
                    save.mutate(Object.fromEntries(changes.map((key) => [key, draft[key]])));
                }
            }}
        >
            <div className="admin-page-heading">
                <div>
                    <h1>Sidtexter</h1>

                    <p>Välj sida och ändra texten. När du sparar publiceras alla ändringar direkt.</p>
                </div>
            </div>

            <div className="admin-tabs" role="group" aria-label="Välj sida">
                {sections.map((name) => (
                    <button
                        type="button"
                        key={name}
                        aria-pressed={section === name}
                        onClick={() => setSection(name)}
                    >
                        {name}
                    </button>
                ))}
            </div>

            <fieldset disabled={save.isPending}>
                <legend>{section}</legend>

                {siteTextKeys
                    .filter((key) => siteFields[key].section === section)
                    .map((key) => {
                        const { label, limit } = siteFields[key];
                        const value = draft[key] ?? text(key);
                        const Control = limit > 100 ? 'textarea' : 'input';

                        return (
                            <div key={key}>
                                <label htmlFor={key}>{label}</label>

                                <span id={key + '-count'}>
                                    {value.length} / {limit}
                                </span>

                                <Control
                                    id={key}
                                    maxLength={limit}
                                    value={value}
                                    rows={limit > 2000 ? 14 : 4}
                                    aria-describedby={key + '-count'}
                                    aria-invalid={!value.trim()}
                                    onChange={(event) => {
                                        setDraft({ ...draft, [key]: event.target.value });
                                        save.reset();
                                    }}
                                />
                            </div>
                        );
                    })}
            </fieldset>

            <div className="site-editor-actions">
                {invalid && (
                    <p role="alert">
                        Fyll i ”{siteFields[invalid].label}” under {siteFields[invalid].section}.
                    </p>
                )}

                {save.isError && (
                    <p role="alert">
                        {save.error instanceof ApiError &&
                        [401, 403, 419].includes(save.error.status ?? 0)
                            ? 'Kopiera dina ändringar och logga in igen för att spara.'
                            : 'Det gick inte att spara. Dina ändringar finns kvar. Försök igen.'}
                    </p>
                )}

                <button
                    type="submit"
                    className="admin-button is-primary"
                    disabled={save.isPending || !changes.length || !!invalid}
                >
                    {save.isPending ? 'Sparar…' : 'Spara och publicera'}
                </button>

                {changes.length > 0 && (
                    <button
                        className="admin-button"
                        type="button"
                        disabled={save.isPending}
                        onClick={() => {
                            setDraft({});
                            save.reset();
                        }}
                    >
                        Ångra alla ändringar
                    </button>
                )}
            </div>

            <UnsavedChangesDialog
                fields={changes.map((key) => siteFields[key].section + ' – ' + siteFields[key].label)}
                mapDirty={false}
                imageDirty={false}
                documentDirty={false}
                disabled={false}
            />
        </form>
    );
}
