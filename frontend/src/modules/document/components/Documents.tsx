import { DocumentItem } from './DocumentItem.tsx';
import type { DocumentItem as DocumentItemType } from '../types/types.ts';

import './Documents.css';

import { documentPresentation } from '../helpers/documentPresentation';

type DocumentsProps = {
    documents: DocumentItemType[];
};

export function Documents({ documents }: DocumentsProps) {
    if (documents.length === 0) return null;

    return (
        <section className="documents" aria-label="Dokument">
            <header className="documents-header">
                <h2>Dokument</h2>

                <p>Underlag för fastigheten. Öppna en PDF i en ny flik eller ladda ner den.</p>
            </header>

            <div className="documents-list">
                {[...documents]
                    .sort((a, b) => documentPresentation(a).order - documentPresentation(b).order)
                    .map((document) => (
                        <DocumentItem key={document.documentId} document={document} />
                    ))}
            </div>
        </section>
    );
}
