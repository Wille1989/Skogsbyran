import { useSiteTexts } from '@/modules/content/hooks/useSiteTexts';
import { DocumentItem } from './DocumentItem.tsx';
import type { DocumentItem as DocumentItemType } from '../types/types.ts';

import './Documents.css';

import { documentPresentation } from '../helpers/documentPresentation';

type DocumentsProps = {
    documents: DocumentItemType[];
};

export function Documents({ documents }: DocumentsProps) {
    const { text } = useSiteTexts();

    if (documents.length === 0) return null;

    return (
        <section className="documents" aria-labelledby="property-documents-title">
            <header className="documents-header">
                <h2 id="property-documents-title">{text('documentsTitle')}</h2>

                <p className="site-copy">{text('documentsIntro')}</p>
            </header>

            <div className="documents-list">
                {[...documents]
                    .sort((a, b) => documentPresentation(a).order - documentPresentation(b).order)
                    .map((document) => (
                        <DocumentItem
                            key={document.documentId}
                            document={document}
                            openLabel={text('documentOpen')}
                            downloadLabel={text('documentDownload')}
                        />
                    ))}
            </div>
        </section>
    );
}
