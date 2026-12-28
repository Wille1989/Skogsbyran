import { useEffect, useMemo, useState, type MouseEvent } from 'react';

import { ApiError } from '@/shared/api/apiFetch';
import { getMapImages } from '../api/mapImages';
import { composeMaps, loadMapImages, type LoadedMaps } from '../helpers/mapImages';
import type { useImageFiles } from '../hooks/useImageFiles';

import '@/shared/components/LoadingSpinner.css';
import './MapImages.css';

type Props = {
    addFiles: ReturnType<typeof useImageFiles>['addFiles'];
    submitLabel: string;
};

export function MapImages({ addFiles, submitLabel }: Props) {
    const [designation, setDesignation] = useState('');
    const [maps, setMaps] = useState<LoadedMaps | null>(null);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    async function generate() {
        const name = designation.trim().replace(/\s+/g, ' ');
        setDesignation(name);
        setError('');
        setMessage('');
        setBusy(true);

        try {
            setMaps(await loadMapImages(await getMapImages(name)));
        } catch (reason) {
            if (reason instanceof ApiError && [422, 502, 503].includes(reason.status ?? 0)) {
                setError(reason.message);
            } else if (reason instanceof ApiError && reason.status === 429) {
                setError('En karta skapas redan eller för många försök har gjorts. Vänta en minut.');
            } else if (reason instanceof ApiError && [401, 419].includes(reason.status ?? 0)) {
                setError('Inloggningen har gått ut. Logga in igen.');
            } else {
                setError('Kartbilderna kunde inte skapas. Kontrollera beteckningen och försök igen.');
            }
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            {!maps && (
                <p>
                    Skapa tre kartbilder från Lantmäteriets Min karta. Den första visar
                    fastighetsgränserna. På de andra två visar en röd nål var fastigheten ligger.
                </p>
            )}

            {maps ? (
                <MapReview
                    maps={maps}
                    designation={designation}
                    submitLabel={submitLabel}
                    onCancel={() => setMaps(null)}
                    onAdd={(files, descriptions) => {
                        addFiles(files, descriptions);
                        setMaps(null);
                        setMessage('Tre kartbilder har lagts till sist under Bilder.');
                    }}
                />
            ) : (
                <form onSubmit={event => {
                    event.preventDefault();
                    if (!busy) void generate();
                }}>
                    <div className="map-designation">
                        <label htmlFor="map-designation">Kommun och fastighetsbeteckning</label>
                        <span id="map-designation-example">Exempelvis Jönköping Månsarps-Boeryd 1:24</span>
                        <input
                            id="map-designation"
                            aria-describedby="map-designation-example"
                            required
                            value={designation}
                            maxLength={90}
                            disabled={busy}
                            onChange={event => {
                                setDesignation(event.target.value);
                                setMessage('');
                                setError('');
                            }}
                        />
                    </div>
                    <button
                        className="admin-button is-primary"
                        disabled={busy || !designation.trim()}
                        aria-busy={busy}
                    >
                        {busy ? <MapProgress /> : 'Skapa kartbilder'}
                    </button>
                </form>
            )}

            <div role="status">
                {busy && (
                    <p>
                        Vi hämtar tre kartbilder från Lantmäteriet. Det kan ta upp till två minuter.
                        Låt sidan vara öppen så visas bilderna här automatiskt.
                    </p>
                )}
                {message && <p>{message}</p>}
            </div>
            {error && <p role="alert">{error}</p>}
        </>
    );
}

function MapProgress() {
    const [seconds, setSeconds] = useState(0);

    useEffect(() => {
        const start = performance.now();
        const timer = window.setInterval(() => {
            setSeconds(Math.floor((performance.now() - start) / 1000));
        }, 1000);

        return () => window.clearInterval(timer);
    }, []);

    return (
        <>
            <span className="spinner" aria-hidden="true" />
            Skapar bilder…
            <span className="map-elapsed" aria-hidden="true">{seconds} s</span>
        </>
    );
}

type ReviewProps = {
    maps: LoadedMaps;
    designation: string;
    submitLabel: string;
    onAdd: (files: File[], descriptions: string[]) => void;
    onCancel: () => void;
};

function MapReview({ maps, designation, submitLabel, onAdd, onCancel }: ReviewProps) {
    const [pin, setPin] = useState(maps.pin);
    const [error, setError] = useState('');
    const [preview, setPreview] = useState(0);
    const [saving, setSaving] = useState(false);

    function placePin(event: MouseEvent<HTMLImageElement>) {
        const bounds = event.currentTarget.getBoundingClientRect();
        const point = {
            x: (event.clientX - bounds.left) * event.currentTarget.naturalWidth / bounds.width,
            y: (event.clientY - bounds.top) * event.currentTarget.naturalHeight / bounds.height,
        };

        if (!maps.accepts(point)) {
            setError('Välj en punkt innanför ett turkost område, en bit från gränsen.');
            return;
        }

        setError('');
        setPin(point);
    }

    const sheets = useMemo(() => composeMaps(maps, pin, designation), [maps, pin, designation]);
    const current = sheets[preview];
    const source = useMemo(() => current.canvas.toDataURL(), [current]);

    async function add() {
        setSaving(true);
        try {
            const files = await Promise.all(sheets.map(async ({ canvas, title }) => {
                const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve));
                if (!blob) throw new Error();
                return new File([blob], title + '.png', { type: blob.type });
            }));
            onAdd(files, sheets.map(sheet => sheet.title + ' för ' + designation));
        } catch {
            setError('Bilderna kunde inte läggas till. Försök igen.');
            setSaving(false);
        }
    }

    return (
        <div>
            <p>
                Kontrollera att alla skiften syns. Den röda ringen visar var nålen sätts på kartorna.
                Klicka i ett turkost område för att flytta den.
            </p>
            <div className="map-actions">
                {sheets.map((sheet, index) => (
                    <button
                        type="button"
                        className="admin-button"
                        key={sheet.title}
                        aria-pressed={preview === index}
                        onClick={() => setPreview(index)}
                    >
                        {sheet.title}
                    </button>
                ))}
            </div>

            <div className="map-preview">
                <img
                    src={source}
                    alt={current.title + ' för ' + designation}
                    onClick={preview === 0 && !saving ? placePin : undefined}
                    className={preview === 0 ? 'map-select' : undefined}
                />
                {preview === 0 && (
                    <span style={{
                        left: pin.x / current.canvas.width * 100 + '%',
                        top: pin.y / current.canvas.height * 100 + '%',
                    }} />
                )}
            </div>

            {error && <p role="alert">{error}</p>}

            <p>
                Lägg till kartbilderna och välj sedan <strong>{submitLabel}</strong> högst upp på sidan.
            </p>

            <div className="map-actions">
                <button type="button" className="admin-button is-primary" disabled={saving} onClick={add}>
                    Lägg till tre kartbilder
                </button>
                <button type="button" className="admin-button" disabled={saving} onClick={onCancel}>
                    Avbryt
                </button>
            </div>
        </div>
    );
}
