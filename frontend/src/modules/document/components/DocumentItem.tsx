import { useState } from 'react';
import { IconDownload } from '@tabler/icons-react';

import { documentPresentation } from '../helpers/documentPresentation';
import { downloadDocument } from '../api/api';
import type { DocumentItem as DocumentItemType } from '../types/types';

type DocumentItemProps = {
    document: DocumentItemType;
    openLabel: string;
    downloadLabel: string;
};

export function DocumentItem({ document, openLabel, downloadLabel }: DocumentItemProps) {
    const { icon: Icon, label } = documentPresentation(document);

    const [downloading, setDownloading] = useState(false);
    const [downloadError, setDownloadError] = useState('');

    async function handleDownload() {
        if (downloading) return;

        setDownloading(true);
        setDownloadError('');

        try {
            const blob = await downloadDocument(document.url);
            const url = URL.createObjectURL(blob);
            const link = window.document.createElement('a');

            link.href = url;
            link.download = document.originalName || document.title;
            window.document.body.append(link);
            link.click();
            link.remove();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch {
            setDownloadError(
                'Det gick inte att ladda ner dokumentet. Försök igen eller öppna PDF-filen och spara den därifrån.'
            );
        } finally {
            setDownloading(false);
        }
    }

    return (
        <article className="document-item">
            <Icon className="document-icon" size={32} stroke={1.5} aria-hidden="true" />

            <div className="document-copy">
                <h3 className="document-name">{document.title || label}</h3>

                <p>PDF</p>
            </div>

            <div className="document-item-actions">
                <a
                    className="document-link"
                    href={document.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={openLabel + ' ' + (document.title || label) + ' (ny flik)'}
                >
                    {openLabel}
                </a>

                <button
                    type="button"
                    onClick={handleDownload}
                    disabled={downloading}
                    aria-label={`${downloadLabel} ${document.title || document.originalName}`}
                >
                    <span className="document-action-label">
                        {downloading ? 'Hämtar…' : downloadLabel}
                    </span>{' '}
                    <IconDownload size={17} aria-hidden="true" />
                </button>
            </div>

            {downloadError && (
                <p className="form-error" role="alert">
                    {downloadError}
                </p>
            )}
        </article>
    );
}
