import { IconMail, IconMapPin, IconPhone } from '@tabler/icons-react';

import { useSiteTexts } from '@/modules/content/hooks/useSiteTexts';
import type { ContactPage } from '../api/api';

import { ContactForm } from './ContactForm';

import './ContactPanel.css';

function ContactDetails() {
    return (
        <section className="contact-details" aria-label="Kontaktuppgifter">
            <address>
                <div>
                    <IconMapPin size={21} aria-hidden="true" />
                    <span>Tranhult 11, 562 91 Månsarp</span>
                </div>

                <div>
                    <IconPhone size={21} aria-hidden="true" />
                    <a href="tel:+46761354649">0761-35 46 49</a>
                </div>

                <div>
                    <IconMail size={21} aria-hidden="true" />
                    <span>
                        <a href="mailto:skogsbyran.jonkoping@telia.com">skogsbyran.jonkoping@telia.com</a>
                        <a href="mailto:magnustrana@gmail.com">magnustrana@gmail.com</a>
                    </span>
                </div>
            </address>
        </section>
    );
}

const contactHeadings = {
    startsida: 'homeContact',
    redovisning: 'accountingContact',
    fastigheter: 'propertyContact',
} as const;

export function ContactPanel({ page }: { page: ContactPage }) {
    const { copy, preview } = useSiteTexts();

    return (
        <section
            id="kontakt"
            tabIndex={-1}
            className="inline-contact"
            aria-labelledby="inline-contact-title"
        >
            <div className="inline-contact-info">
                <h2 id="inline-contact-title">{copy(contactHeadings[page])}</h2>

                <ContactDetails />
            </div>

            <ContactForm inert={!!preview} formId={`kontakt-${page}`} />
        </section>
    );
}
