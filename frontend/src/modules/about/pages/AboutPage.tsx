import { useSiteTexts } from '@/modules/content/hooks/useSiteTexts';

import './AboutPage.css';

import { Link } from 'react-router-dom';
import { IconArrowLeft } from '@tabler/icons-react';

export function AboutPage() {
    const { text } = useSiteTexts();

    return (
        <article className="about-page" aria-labelledby="about-page-title">
            <Link to="/" className="about-back">
                <IconArrowLeft size={19} aria-hidden="true" />
                Tillbaka
            </Link>

            <h1 id="about-page-title">{text('aboutTitle')}</h1>

            <p className="site-copy">{text('aboutBody')}</p>

            <section aria-labelledby="about-contact-title">
                <h2 id="about-contact-title">Kontakta Skogsbyrån</h2>

                <address>
                    Tranhult 11, 562 91 Månsarp
                    <br />
                    <a href="tel:+46761354649">0761-35 46 49</a>
                    <br />
                    <a href="mailto:skogsbyran.jonkoping@telia.com">skogsbyran.jonkoping@telia.com</a>
                </address>
            </section>
        </article>
    );
}
