import { IconArrowRight } from '@tabler/icons-react';

import { ContactButton } from '@/modules/contact/components/ContactButton';

import { LandscapeImage } from '../components/LandscapeImage';
import { useSiteTexts } from '../hooks/useSiteTexts';

import './AccountingPage.css';

export function AccountingPage() {
    const { text } = useSiteTexts();

    return (
        <article className="accounting-page">
            <div>
                <h1>{text('serviceTitle')}</h1>

                <p className="site-copy">{text('serviceIntro')}</p>

                <h2>{text('bookkeepingTitle')}</h2>

                <p className="site-copy">{text('bookkeepingBody')}</p>

                <h2>{text('startTitle')}</h2>

                <p className="site-copy">{text('startBody')}</p>

                <div className="accounting-contact">
                    <ContactButton className="site-action">
                        Kontakta mig <IconArrowRight size={20} aria-hidden="true" />
                    </ContactButton>

                    <a href="tel:+46761354649">0761-35 46 49</a>
                </div>
            </div>

            <LandscapeImage sizes="(max-width: 800px) calc(100vw - 40px), 460px" />
        </article>
    );
}
