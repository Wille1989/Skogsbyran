import { ContactArrow } from '@/modules/contact/components/ContactArrow';
import { Breadcrumbs } from '@/shared/components/Breadcrumbs';

import { useSiteTexts } from '../hooks/useSiteTexts';

import './AccountingPage.css';

function AccountingImage({ scene }: { scene: 'office' | 'receipts' | 'meeting' }) {
    const path = `/images/accounting-${scene}`;

    return (
        <img
            src={`${path}.webp`}
            srcSet={`${path}-512.webp 512w, ${path}.webp 1024w`}
            sizes="(max-width: 800px) calc(100vw - 40px), (max-width: 1248px) 40vw, 480px"
            width={1024}
            height={504}
            alt=""
            loading={scene === 'office' ? 'eager' : 'lazy'}
        />
    );
}

export function AccountingPage() {
    const { text } = useSiteTexts();

    return (
        <article className="accounting-page">
            <Breadcrumbs current="Redovisning" />

            <header className="accounting-row">
                <div>
                    <h1>{text('serviceTitle')}</h1>

                    <p className="site-copy">{text('serviceIntro')}</p>
                </div>

                <AccountingImage scene="office" />
            </header>

            <section className="accounting-row accounting-row-reverse">
                <div>
                    <h2>{text('bookkeepingTitle')}</h2>

                    <p className="site-copy">{text('bookkeepingBody')}</p>
                </div>

                <AccountingImage scene="receipts" />
            </section>

            <section className="accounting-row">
                <div>
                    <h2>{text('startTitle')}</h2>

                    <p className="site-copy">{text('startBody')}</p>

                    <p className="accounting-contact">
                        Välkommen att höra av dig!&nbsp;<ContactArrow />
                    </p>
                </div>

                <AccountingImage scene="meeting" />
            </section>
        </article>
    );
}
