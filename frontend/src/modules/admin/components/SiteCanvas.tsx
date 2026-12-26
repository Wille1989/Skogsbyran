import { useLayoutEffect, useRef } from 'react';

import { ContactPanel } from '@/modules/contact/components/ContactPanel';
import type { ImageDraft, ImageSlot } from '@/modules/content/config/siteImages';
import { siteFields, siteTextKeys, type SiteTexts, type TextKey } from '@/modules/content/config/siteTexts';
import { SitePreview } from '@/modules/content/hooks/useSiteTexts';
import { AccountingPage } from '@/modules/content/pages/AccountingPage';
import { HomePage } from '@/modules/content/pages/HomePage';
import { IndexPage } from '@/modules/property/pages/IndexPage';
import Footer from '@/shared/components/Footer';
import Navbar from '@/shared/components/Navbar';

import './SiteCanvas.css';

export type CanvasPage = 'Startsida' | 'Om oss' | 'Ekonomi' | 'Fastigheter';

export type Selection = { text: TextKey } | { image: ImageSlot };

type Props = {
    page: CanvasPage;
    texts: SiteTexts;
    images: ImageDraft;
    selection: Selection | null;
    onSelect?: (selection: Selection) => void;
};

export function SiteCanvas({ page, texts, images, selection, onSelect }: Props) {
    const canvas = useRef<HTMLDivElement>(null);
    const home = page === 'Startsida' || page === 'Om oss';
    const contact = home ? 'startsida' : page === 'Ekonomi' ? 'redovisning' : 'fastigheter';

    useLayoutEffect(() => {
        if (page === 'Om oss') {
            canvas.current?.querySelector('#om-skogsbyran')?.scrollIntoView();
        } else {
            canvas.current?.scrollTo(0, 0);
        }
    }, [page]);

    useLayoutEffect(() => {
        if (!selection) return;

        const selector = 'image' in selection
            ? '[data-edit-image="' + selection.image + '"]'
            : '[data-edit-text="' + selection.text + '"]';

        const target = canvas.current?.querySelector(selector);
        target?.scrollIntoView({ block: 'nearest' });
    }, [selection]);

    function renderText(key: TextKey, value: string, inControl: boolean) {
        const chosen = selection && 'text' in selection && selection.text === key;

        // Menu items, links and filters already have a focusable control.
        if (inControl) {
            return (
                <span data-edit-text={key} data-chosen={chosen || undefined}>
                    {value || siteFields[key].label}
                </span>
            );
        }

        return (
            <span
                data-edit-text={key}
                data-chosen={chosen || undefined}
                role="button"
                tabIndex={0}
                aria-label={'Redigera ' + siteFields[key].label + ' – ' + siteFields[key].section}
                onClick={() => onSelect?.({ text: key })}
                onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onSelect?.({ text: key });
                    }
                }}
            >
                {value || siteFields[key].label}
            </span>
        );
    }

    return (
        <SitePreview.Provider value={{
            texts,
            images,
            renderText: onSelect && renderText,
            editImage: onSelect && ((image) => onSelect({ image })),
            selectedImage: selection && 'image' in selection ? selection.image : undefined,
        }}>
            <div className="site-canvas" ref={canvas}>
                <div
                    className={'wrapper public-layout' + (home ? ' home-layout' : '')}
                    inert={!onSelect}
                    onAuxClickCapture={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                    }}
                    onClickCapture={(event) => {
                        if (!(event.target instanceof Element)) return;
                        const control = event.target.closest('a, button');
                        if (!control) return;

                        // Never navigate, submit or track an ad click inside the editor.
                        event.preventDefault();
                        event.stopPropagation();
                        const key = control.querySelector<HTMLElement>('[data-edit-text]')?.dataset.editText;
                        const text = siteTextKeys.find((name) => name === key);
                        if (text) onSelect?.({ text });
                    }}
                >
                    <Navbar showContact />

                    <div className="main-content">
                        {home ? <HomePage /> : page === 'Ekonomi' ? <AccountingPage /> : <IndexPage />}
                        <ContactPanel key={contact} page={contact} />
                    </div>

                    <Footer />
                </div>
            </div>
        </SitePreview.Provider>
    );
}
